import { MercadoPagoConfig, Preference } from 'mercadopago'
import { CONFIG, PlanType } from '../config/index.js'

const client = new MercadoPagoConfig({
  accessToken: CONFIG.mercadopago.accessToken,
})

const preference = new Preference(client)

interface CreatePaymentLinkParams {
  plan: PlanType
  telegramId: string
  username?: string
}

export async function createPaymentLink({
  plan,
  telegramId,
  username,
}: CreatePaymentLinkParams) {
  const planData = CONFIG.plans[plan]

  try {
    const response = await preference.create({
      body: {
        items: [
          {
            id: plan,
            title: planData.name,
            description: planData.description,
            quantity: 1,
            unit_price: planData.price,
            currency_id: 'ARS',
          },
        ],
        back_urls: {
          success: `${CONFIG.server.webhookUrl}/success`,
          failure: `${CONFIG.server.webhookUrl}/failure`,
          pending: `${CONFIG.server.webhookUrl}/pending`,
        },
        auto_return: 'approved',
        external_reference: JSON.stringify({
          telegramId,
          username,
          plan,
        }),
        notification_url: `${CONFIG.server.webhookUrl}/mercadopago`,
        statement_descriptor: 'VIP Subscription',
        expires: true,
        expiration_date_from: new Date().toISOString(),
        expiration_date_to: new Date(
          Date.now() + 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    })

    return {
      preferenceId: response.id,
      initPoint: response.init_point,
      sandboxInitPoint: response.sandbox_init_point,
    }
  } catch (error) {
    console.error('Error creating payment link:', error)
    throw error
  }
}

export async function getPreference(preferenceId: string) {
  try {
    return await preference.get({ preferenceId })
  } catch (error) {
    console.error('Error getting preference:', error)
    throw error
  }
}
