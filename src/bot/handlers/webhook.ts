import express from 'express'
import { Bot } from 'grammy'
import { updateSubscriptionStatus } from '../../services/database.js'
import { addUserToGroup } from '../../services/telegram.js'
import { createSuccessKeyboard } from '../keyboards/plans.js'

export function setupWebhook(app: express.Application, bot: Bot) {
  app.post('/mercadopago', async (req, res) => {
    try {
      const { type, data } = req.body

      if (type === 'payment') {
        const paymentId = data.id

        const payment = await fetch(
          `https://api.mercadopago.com/v1/payments/${paymentId}`,
          {
            headers: {
              Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
            },
          }
        ).then((r) => r.json())

        if (payment.status === 'approved') {
          const externalReference = JSON.parse(
            payment.external_reference || '{}'
          )
          const { telegramId } = externalReference

          const preference = await fetch(
            `https://api.mercadopago.com/checkout/preferences/${payment.preference_id}`,
            {
              headers: {
                Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
              },
            }
          ).then((r) => r.json())

          await updateSubscriptionStatus(
            payment.preference_id,
            'approved',
            paymentId.toString()
          )

          const inviteLink = await addUserToGroup(bot, parseInt(telegramId))

          await bot.api.sendMessage(
            telegramId,
            `
✅ *¡Pago confirmado!*

Tu suscripción ha sido activada correctamente.

Haz clic en el botón de abajo para unirte al grupo VIP:
            `.trim(),
            {
              parse_mode: 'Markdown',
              reply_markup: createSuccessKeyboard(inviteLink),
            }
          )
        }
      }

      res.status(200).send('OK')
    } catch (error) {
      console.error('Webhook error:', error)
      res.status(500).send('Error')
    }
  })

  app.get('/success', async (req, res) => {
    res.send(`
      <html>
        <head>
          <title>Pago Exitoso</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            .container {
              background: white;
              padding: 40px;
              border-radius: 10px;
              text-align: center;
              box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            }
            h1 {
              color: #4CAF50;
              margin-bottom: 20px;
            }
            p {
              color: #666;
              font-size: 18px;
            }
            .icon {
              font-size: 64px;
              margin-bottom: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">✅</div>
            <h1>¡Pago Exitoso!</h1>
            <p>Tu suscripción ha sido activada.</p>
            <p>Vuelve a Telegram para acceder al grupo VIP.</p>
          </div>
        </body>
      </html>
    `)
  })

  app.get('/failure', async (req, res) => {
    res.send(`
      <html>
        <head>
          <title>Pago Fallido</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            }
            .container {
              background: white;
              padding: 40px;
              border-radius: 10px;
              text-align: center;
              box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            }
            h1 {
              color: #f44336;
              margin-bottom: 20px;
            }
            p {
              color: #666;
              font-size: 18px;
            }
            .icon {
              font-size: 64px;
              margin-bottom: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">❌</div>
            <h1>Pago Fallido</h1>
            <p>Hubo un problema con tu pago.</p>
            <p>Por favor, intenta nuevamente.</p>
          </div>
        </body>
      </html>
    `)
  })

  app.get('/pending', async (req, res) => {
    res.send(`
      <html>
        <head>
          <title>Pago Pendiente</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            }
            .container {
              background: white;
              padding: 40px;
              border-radius: 10px;
              text-align: center;
              box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            }
            h1 {
              color: #ff9800;
              margin-bottom: 20px;
            }
            p {
              color: #666;
              font-size: 18px;
            }
            .icon {
              font-size: 64px;
              margin-bottom: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">⏳</div>
            <h1>Pago Pendiente</h1>
            <p>Tu pago está siendo procesado.</p>
            <p>Te notificaremos cuando esté confirmado.</p>
          </div>
        </body>
      </html>
    `)
  })
}
