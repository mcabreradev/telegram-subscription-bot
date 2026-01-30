import { InlineKeyboard } from 'grammy'
import { CONFIG } from '../config/index.js'

export function createPlansKeyboard() {
  const keyboard = new InlineKeyboard()

  keyboard
    .text(
      `💎 ${CONFIG.plans.weekly.name} - $${CONFIG.plans.weekly.price}`,
      'plan:weekly'
    )
    .row()
    .text(
      `💎 ${CONFIG.plans.monthly.name} - $${CONFIG.plans.monthly.price}`,
      'plan:monthly'
    )
    .row()
    .text(
      `💎 ${CONFIG.plans.yearly.name} - $${CONFIG.plans.yearly.price}`,
      'plan:yearly'
    )

  return keyboard
}

export function createPaymentKeyboard(paymentLink: string, preferenceId: string) {
  return new InlineKeyboard()
    .url('💳 Pagar con Mercado Pago', paymentLink)
    .row()
    .text('✅ Verificar Pago', `verify:${preferenceId}`)
    .row()
    .text('🔙 Volver a planes', 'back_to_plans')
}

export function createVerificationKeyboard(preferenceId: string) {
  return new InlineKeyboard()
    .text('✅ Verificar Pago', `verify:${preferenceId}`)
    .row()
    .text('🔙 Volver a planes', 'back_to_plans')
}

export function createSuccessKeyboard(inviteLink: string) {
  return new InlineKeyboard().url('🎉 Entrar al Grupo VIP', inviteLink)
}
