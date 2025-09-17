import { NextResponse } from 'next/server'
import { verifyActionToken } from '@/lib/email'
import { getBlock, getUserBySupabaseId, createAuditLog } from '@/lib/mongodb'
import { rescheduleReminder } from '@/scheduler/agenda'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const blockId = searchParams.get('blockId')
    const token = searchParams.get('token')

    if (!blockId || !token) {
      return new Response('Invalid parameters', { status: 400 })
    }

    const block = await getBlock(blockId)
    if (!block) {
      return new Response('Block not found', { status: 404 })
    }

    const user = await getUserBySupabaseId(block.userId)
    if (!user) {
      return new Response('User not found', { status: 404 })
    }

    if (!verifyActionToken(blockId, user.supabaseId, token)) {
      return new Response('Invalid token', { status: 403 })
    }

    // Snooze for 10 minutes (reschedule reminder for 10 minutes later)
    const originalStartTime = new Date(block.startTime)
    const snoozeUntil = new Date(Date.now() + 10 * 60 * 1000)
    
    // Create a temporary modified block for rescheduling
    const snoozedBlock = {
      ...block,
      startTime: snoozeUntil.toISOString(),
      reminderOffsetMinutes: 0 // Send reminder immediately when snooze time is reached
    }

    await rescheduleReminder(snoozedBlock)
    
    // Log the snooze action
    await createAuditLog(user.supabaseId, 'reminder_snoozed', {
      blockId,
      originalTime: originalStartTime.toISOString(),
      snoozeUntil: snoozeUntil.toISOString()
    })

    return new Response(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Reminder Snoozed</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; margin: 0; padding: 40px; background: #F7FBFF; }
            .container { max-width: 400px; margin: 0 auto; background: white; padding: 32px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); text-align: center; }
            .icon { color: #F59E0B; margin-bottom: 16px; }
            h1 { color: #0F1724; margin: 0 0 16px 0; font-size: 24px; }
            p { color: #6B7280; margin: 0 0 24px 0; line-height: 1.5; }
            .btn { display: inline-block; background: #0B5FFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; }
            .btn:hover { background: #0950d6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="icon">⏰</div>
            <h1>Reminder Snoozed</h1>
            <p>Your reminder for "${block.title}" has been snoozed for 10 minutes. You'll receive another notification shortly.</p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="btn">Go to Dashboard</a>
          </div>
        </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html' }
    })

  } catch (error) {
    console.error('Error processing snooze:', error)
    return new Response('Internal server error', { status: 500 })
  }
}