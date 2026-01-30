import { Bot } from 'grammy'
import express from 'express'
import { CONFIG } from '../config/index.js'
import { handleStart } from './handlers/start.js'
import {
  handleBackToPlans,
  handlePaymentVerification,
  handlePlanSelection,
} from './handlers/payment.js'
import { setupWebhook } from './handlers/webhook.js'
import { getActiveSubscription } from '../services/database.js'

const bot = new Bot(CONFIG.telegram.botToken)
const app = express()

app.use(express.json())

bot.command('start', handleStart)

bot.command('status', async (ctx) => {
  const user = ctx.from

  if (!user) return

  const subscription = await getActiveSubscription(user.id.toString())

  if (!subscription) {
    await ctx.reply(
      '❌ No tienes una suscripción activa.\n\nUsa /start para ver los planes disponibles.'
    )
    return
  }

  const message = `
✅ *Suscripción Activa*

📦 Plan: ${subscription.plan.toUpperCase()}
💰 Monto: $${subscription.amount}
📅 Expira: ${subscription.expiresAt?.toLocaleDateString('es-AR')}

Tu suscripción está activa y puedes acceder al grupo VIP.
  `.trim()

  await ctx.reply(message, { parse_mode: 'Markdown' })
})

bot.callbackQuery(/^plan:/, (ctx) => handlePlanSelection(ctx, bot))
bot.callbackQuery(/^verify:/, (ctx) => handlePaymentVerification(ctx, bot))
bot.callbackQuery('back_to_plans', handleBackToPlans)

setupWebhook(app, bot)

bot.catch((err) => {
  console.error('Bot error:', err)
})

async function start() {
  console.log('Starting bot...')

  app.listen(CONFIG.server.port, () => {
    console.log(`Webhook server running on port ${CONFIG.server.port}`)
  })

  await bot.start()

  console.log('Bot started successfully!')
}

start()
