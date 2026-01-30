import { CommandContext, Context } from 'grammy'
import { findOrCreateUser } from '../../services/database.js'
import { createPlansKeyboard } from '../keyboards/plans.js'

export async function handleStart(ctx: CommandContext<Context>) {
  const user = ctx.from

  if (!user) return

  await findOrCreateUser(user.id.toString(), {
    username: user.username,
    firstName: user.first_name,
    lastName: user.last_name,
  })

  const welcomeMessage = `
¡Hola ${user.first_name}! 👋

Bienvenido al sistema de suscripciones VIP.

Aquí podrás acceder a contenido exclusivo, beneficios especiales y mucho más.

*Planes disponibles:*

💎 *VIP Semanal* - $29.70
   • Duración: 7 días
   • Acceso completo al grupo VIP

💎 *VIP Mensual* - $39.70
   • Duración: 30 días
   • Acceso completo al grupo VIP

💎 *VIP Anual* - $89.99
   • Duración: 365 días
   • Acceso completo al grupo VIP
   • WhatsApp personal incluido

Selecciona el plan que prefieras:
  `.trim()

  await ctx.reply(welcomeMessage, {
    parse_mode: 'Markdown',
    reply_markup: createPlansKeyboard(),
  })
}
