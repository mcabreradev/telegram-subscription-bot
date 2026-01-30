import { config } from 'dotenv'

config()

export const CONFIG = {
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN!,
    groupId: process.env.TELEGRAM_GROUP_ID!,
  },
  mercadopago: {
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
  },
  server: {
    port: parseInt(process.env.PORT || '3000'),
    webhookUrl: process.env.WEBHOOK_URL!,
  },
  plans: {
    weekly: {
      name: 'VIP Semanal',
      price: 2970,
      duration: 7,
      description: 'Acceso VIP por 7 días'
    },
    monthly: {
      name: 'VIP Mensual',
      price: 3970,
      duration: 30,
      description: 'Acceso VIP por 30 días'
    },
    yearly: {
      name: 'VIP Anual + WhatsApp',
      price: 8999,
      duration: 365,
      description: 'Acceso VIP por 1 año + WhatsApp personal'
    }
  }
}

export type PlanType = keyof typeof CONFIG.plans
