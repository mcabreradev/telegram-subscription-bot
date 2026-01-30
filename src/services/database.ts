import { PrismaClient } from '@prisma/client'
import { PlanType, CONFIG } from '../config/index.js'

const prisma = new PrismaClient()

export async function findOrCreateUser(telegramId: string, userData?: {
  username?: string
  firstName?: string
  lastName?: string
}) {
  return prisma.user.upsert({
    where: { telegramId },
    update: {
      username: userData?.username,
      firstName: userData?.firstName,
      lastName: userData?.lastName,
    },
    create: {
      telegramId,
      username: userData?.username,
      firstName: userData?.firstName,
      lastName: userData?.lastName,
    },
  })
}

export async function createSubscription(
  telegramId: string,
  plan: PlanType,
  preferenceId: string
) {
  const user = await findOrCreateUser(telegramId)
  const planData = CONFIG.plans[plan]

  return prisma.subscription.create({
    data: {
      userId: user.id,
      plan,
      amount: planData.price,
      preferenceId,
      status: 'pending',
    },
  })
}

export async function updateSubscriptionStatus(
  preferenceId: string,
  status: string,
  paymentId?: string
) {
  const subscription = await prisma.subscription.findFirst({
    where: { preferenceId },
  })

  if (!subscription) return null

  const planData = CONFIG.plans[subscription.plan as PlanType]
  const expiresAt = status === 'approved' 
    ? new Date(Date.now() + planData.duration * 24 * 60 * 60 * 1000)
    : null

  return prisma.subscription.update({
    where: { id: subscription.id },
    data: {
      status,
      paymentId,
      expiresAt,
      mercadopagoId: paymentId,
    },
  })
}

export async function getActiveSubscription(telegramId: string) {
  const user = await prisma.user.findUnique({
    where: { telegramId },
    include: {
      subscriptions: {
        where: {
          status: 'approved',
          expiresAt: {
            gte: new Date(),
          },
        },
        orderBy: {
          expiresAt: 'desc',
        },
        take: 1,
      },
    },
  })

  return user?.subscriptions[0] || null
}

export async function getPendingPayment(telegramId: string) {
  const user = await prisma.user.findUnique({
    where: { telegramId },
    include: {
      subscriptions: {
        where: {
          status: 'pending',
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 1,
      },
    },
  })

  return user?.subscriptions[0] || null
}

export { prisma }
