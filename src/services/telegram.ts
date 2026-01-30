import { Bot } from 'grammy'
import { CONFIG } from '../config/index.js'

export async function addUserToGroup(bot: Bot, userId: number) {
  try {
    const inviteLink = await bot.api.createChatInviteLink(
      CONFIG.telegram.groupId,
      {
        member_limit: 1,
        expire_date: Math.floor(Date.now() / 1000) + 3600,
      }
    )

    return inviteLink.invite_link
  } catch (error) {
    console.error('Error creating invite link:', error)
    throw error
  }
}

export async function removeUserFromGroup(bot: Bot, userId: number) {
  try {
    await bot.api.banChatMember(CONFIG.telegram.groupId, userId)
    await bot.api.unbanChatMember(CONFIG.telegram.groupId, userId)
    return true
  } catch (error) {
    console.error('Error removing user from group:', error)
    return false
  }
}

export async function isUserInGroup(bot: Bot, userId: number) {
  try {
    const member = await bot.api.getChatMember(CONFIG.telegram.groupId, userId)
    return ['member', 'administrator', 'creator'].includes(member.status)
  } catch (error) {
    return false
  }
}
