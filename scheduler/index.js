const Agenda = require('agenda')
const { sendReminderEmail } = require('../src/lib/email')
const { getBlock, getUserBySupabaseId, createAuditLog } = require('../src/lib/mongodb')

const mongoConnectionString = process.env.MONGODB_URI
const agenda = new Agenda({
  db: { address: mongoConnectionString, collection: 'agendaJobs' },
  processEvery: '1 minute',
  maxConcurrency: 10
})

// Job definition
agenda.define('send-reminder-email', async (job) => {
  const { blockId, userId } = job.attrs.data
  
  try {
    console.log(`Processing reminder job for block ${blockId}`)
    
    // Fetch fresh block data to ensure it still exists and is valid
    const block = await getBlock(blockId)
    if (!block || block.status !== 'active') {
      console.log(`Block ${blockId} no longer exists or is inactive, skipping reminder`)
      return
    }

    // Check if block start time is still in the future
    const startTime = new Date(block.startTime)
    const now = new Date()
    
    if (startTime <= now) {
      console.log(`Block ${blockId} has already started or passed, skipping reminder`)
      return
    }

    // Get user data
    const user = await getUserBySupabaseId(userId)
    if (!user) {
      console.log(`User ${userId} not found, skipping reminder`)
      return
    }

    // Send email
    await sendReminderEmail(user, block)
    
    // Create audit log
    await createAuditLog(userId, 'reminder_sent', {
      blockId,
      sentAt: new Date().toISOString(),
      recipientEmail: user.email
    })
    
    console.log(`Reminder sent successfully for block ${blockId}`)
    
  } catch (error) {
    console.error(`Error sending reminder for block ${blockId}:`, error)
    
    // Log the error
    try {
      await createAuditLog(userId, 'reminder_failed', {
        blockId,
        error: error.message,
        failedAt: new Date().toISOString()
      })
    } catch (logError) {
      console.error('Error logging failed reminder:', logError)
    }
    
    throw error // Re-throw to let Agenda handle retry logic
  }
})

// Helper functions for scheduling
async function scheduleReminder(block) {
  const reminderTime = new Date(
    new Date(block.startTime).getTime() - (block.reminderOffsetMinutes || 10) * 60 * 1000
  )
  
  // Skip if reminder time has already passed
  if (reminderTime <= new Date()) {
    console.log(`Reminder time for block ${block._id} has passed, skipping scheduling`)
    return
  }
  
  const jobName = `notify:${block.userId}:${block._id}`
  
  // Cancel any existing job with the same name to prevent duplicates
  await agenda.cancel({ 'data.jobName': jobName })
  
  // Schedule new job
  const job = await agenda.schedule(reminderTime, 'send-reminder-email', {
    blockId: block._id,
    userId: block.userId,
    jobName
  })
  
  console.log(`Scheduled reminder for block ${block._id} at ${reminderTime.toISOString()}`)
  return job
}

async function cancelReminder(blockId) {
  const cancelCount = await agenda.cancel({ 'data.blockId': blockId })
  console.log(`Cancelled ${cancelCount} reminder jobs for block ${blockId}`)
  return cancelCount
}

async function rescheduleReminder(block) {
  // Cancel existing reminder
  await cancelReminder(block._id)
  
  // Schedule new reminder
  return scheduleReminder(block)
}

// Graceful shutdown
const graceful = () => {
  console.log('Shutting down agenda gracefully...')
  agenda.stop().then(() => {
    console.log('Agenda stopped')
    process.exit(0)
  })
}

process.on('SIGTERM', graceful)
process.on('SIGINT', graceful)

// Start the agenda
async function start() {
  try {
    console.log('Starting Quiet Hours Scheduler...')
    await agenda.start()
    console.log('Agenda started successfully')
    
    // Clean up old completed jobs periodically
    setInterval(async () => {
      try {
        const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000) // 24 hours ago
        const result = await agenda.cancel({
          lastFinishedAt: { $lt: cutoff }
        })
        if (result > 0) {
          console.log(`Cleaned up ${result} old completed jobs`)
        }
      } catch (error) {
        console.error('Error cleaning up jobs:', error)
      }
    }, 60 * 60 * 1000) // Run cleanup every hour
    
  } catch (error) {
    console.error('Failed to start agenda:', error)
    process.exit(1)
  }
}

// Only start if this file is run directly (not imported)
if (require.main === module) {
  start()
}

module.exports = {
  agenda,
  scheduleReminder,
  cancelReminder,
  rescheduleReminder
}