import { NextResponse } from 'next/server'
import { scheduleReminder, cancelReminder, rescheduleReminder } from '@/scheduler/agenda'
import { createAuditLog } from '@/lib/mongodb'

export async function POST(request) {
  try {
    // Verify webhook signature (simplified for demo)
    const signature = request.headers.get('x-supabase-signature')
    
    if (signature !== 'internal' && signature !== process.env.SUPABASE_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = await request.json()
    const { type, table, record } = payload

    if (table !== 'blocks') {
      return NextResponse.json({ success: true }) // Ignore non-block events
    }

    console.log('Processing webhook:', { type, blockId: record._id })

    switch (type) {
      case 'INSERT':
        await scheduleReminder(record)
        await createAuditLog(record.userId, 'reminder_scheduled', { 
          blockId: record._id,
          scheduledFor: new Date(new Date(record.startTime).getTime() - record.reminderOffsetMinutes * 60 * 1000).toISOString()
        })
        break

      case 'UPDATE':
        await rescheduleReminder(record)
        await createAuditLog(record.userId, 'reminder_rescheduled', { 
          blockId: record._id,
          scheduledFor: new Date(new Date(record.startTime).getTime() - record.reminderOffsetMinutes * 60 * 1000).toISOString()
        })
        break

      case 'DELETE':
        await cancelReminder(record._id)
        await createAuditLog(record.userId, 'reminder_cancelled', { 
          blockId: record._id
        })
        break

      default:
        console.log('Unknown webhook type:', type)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}