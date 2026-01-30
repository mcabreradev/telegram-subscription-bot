import { CallbackQueryContext, Context } from 'grammy'
import { createPaymentLink } from '../../services/mercadopago.js'
import {
  createSubscription,
  getActiveSubscription,
  getPendingPayment,
  updateSubscriptionStatus,
} from '../../services/database.js'
import {
  createPaymentKeyboard,
  createPlansKeyboard,
  createSuccessKeyboard,
  createVerificationKeyboard,
} from '../keyboards/plans.js'
import { PlanType, CONFIG } from '../../config/index.js'
import { addUserToGroup } from '../../services/telegram.js'
import { Bot } from 'grammy'

export async function handlePlanSelection(
  ctx: CallbackQueryContext<Context>,
  bot: Bot
) {
  const callbackData = ctx.callbackQuery.data

  if (!callbackData.startsWith('plan:')) return

  const plan = callbackData.split(':')[1] as PlanType
  const planData = CONFIG.plans[plan]

  if (!planData) {
    await ctx.answerCallbackQuery('Plan no válido')
    return
  }

  await ctx.answerCallbackQuery('Generando link de pago...')

  const user = ctx.from

  if (!user) return

  try {
    const { preferenceId, initPoint } = await createPaymentLink({
      plan,
      telegramId: user.id.toString(),
      username: user.username,
    })

    await createSubscription(user.id.toString(), plan, preferenceId)

    const paymentMessage = `
✨ *${planData.name}*

💰 Precio: $${planData.price} ARS
⏰ Duración: ${planData.duration} días

📝 *Descripción:*
${planData.description}

Para continuar, haz clic en el botón de abajo para completar el pago con Mercado Pago.

Una vez realizado el pago, presiona "Verificar Pago" para activar tu suscripción.
    `.trim()

    await ctx.editMessageText(paymentMessage, {
      parse_mode: 'Markdown',
      reply_markup: createPaymentKeyboard(initPoint!, preferenceId!),
    })
  } catch (error) {
    console.error('Error creating payment:', error)
    await ctx.editMessageText(
      '❌ Hubo un error al generar el link de pago. Por favor, intenta nuevamente.'
    )
  }
}

export async function handlePaymentVerification(
  ctx: CallbackQueryContext<Context>,
  bot: Bot
) {
  const callbackData = ctx.callbackQuery.data

  if (!callbackData.startsWith('verify:')) return

  const preferenceId = callbackData.split(':')[1]
  const user = ctx.from

  if (!user) return

  await ctx.answerCallbackQuery('Verificando pago...')

  try {
    const activeSubscription = await getActiveSubscription(user.id.toString())

    if (activeSubscription) {
      const inviteLink = await addUserToGroup(bot, user.id)

      const successMessage = `
✅ *¡Pago confirmado!*

Tu suscripción está activa hasta: ${activeSubscription.expiresAt?.toLocaleDateString(
        'es-AR'
      )}

Haz clic en el botón de abajo para unirte al grupo VIP:
      `.trim()

      await ctx.editMessageText(successMessage, {
        parse_mode: 'Markdown',
        reply_markup: createSuccessKeyboard(inviteLink),
      })
      return
    }

    const pendingPayment = await getPendingPayment(user.id.toString())

    if (!pendingPayment) {
      await ctx.editMessageText(
        '❌ No se encontró un pago pendiente. Por favor, selecciona un plan nuevamente.',
        {
          reply_markup: createPlansKeyboard(),
        }
      )
      return
    }

    await ctx.editMessageText(
      '⏳ Tu pago aún está siendo procesado. Por favor, espera unos momentos y verifica nuevamente.',
      {
        reply_markup: createVerificationKeyboard(preferenceId),
      }
    )
  } catch (error) {
    console.error('Error verifying payment:', error)
    await ctx.answerCallbackQuery(
      '❌ Error al verificar el pago. Intenta nuevamente.'
    )
  }
}

export async function handleBackToPlans(ctx: CallbackQueryContext<Context>) {
  const user = ctx.from

  if (!user) return

  const welcomeMessage = `
Selecciona el plan que prefieras:

💎 *VIP Semanal* - $29.70
   • Duración: 7 días

💎 *VIP Mensual* - $39.70
   • Duración: 30 días

💎 *VIP Anual* - $89.99
   • Duración: 365 días
   • WhatsApp personal
  `.trim()

  await ctx.editMessageText(welcomeMessage, {
    parse_mode: 'Markdown',
    reply_markup: createPlansKeyboard(),
  })

  await ctx.answerCallbackQuery()
}
