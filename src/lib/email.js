import sgMail from '@sendgrid/mail'
import { format } from 'date-fns'

sgMail.setApiKey(process.env.SENDGRID_API_KEY)

export async function sendReminderEmail(user, block) {
  const localStartTime = format(new Date(block.startTime), 'PPpp')
  const localEndTime = format(new Date(block.endTime), 'PPpp')
  
  const snoozeUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/snooze?blockId=${block._id}&token=${generateActionToken(block._id, user.supabaseId)}`
  const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/cancel?blockId=${block._id}&token=${generateActionToken(block._id, user.supabaseId)}`

  const msg = {
    to: user.email,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: `Reminder: "${block.title}" starts in 10 minutes`,
    html: createEmailTemplate(block, localStartTime, localEndTime, snoozeUrl, cancelUrl),
  }

  try {
    await sgMail.send(msg)
    console.log(`Reminder email sent to ${user.email} for block ${block._id}`)
    return true
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}

function createEmailTemplate(block, startTime, endTime, snoozeUrl, cancelUrl) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Quiet Hours Reminder</title>
        <style>
            body { font-family: Inter, Arial, sans-serif; margin: 0; padding: 0; background-color: #F7FBFF; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #0B5FFF; color: white; padding: 24px; text-align: center; }
            .content { padding: 32px 24px; }
            .block-details { background-color: #F7FBFF; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .actions { text-align: center; margin: 32px 0; }
            .btn { display: inline-block; padding: 12px 24px; margin: 0 8px; text-decoration: none; border-radius: 6px; font-weight: 500; }
            .btn-snooze { background-color: #F59E0B; color: white; }
            .btn-cancel { background-color: #6B7280; color: white; }
            .footer { background-color: #0F1724; color: #6B7280; padding: 20px; text-align: center; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0; font-size: 24px;">Quiet Hours Scheduler</h1>
                <p style="margin: 8px 0 0 0; opacity: 0.9;">Your study block is about to begin</p>
            </div>
            
            <div class="content">
                <h2 style="color: #0F1724; margin-top: 0;">Reminder: ${block.title}</h2>
                <p style="color: #6B7280; font-size: 16px;">Your quiet hours session will start in 10 minutes. Here are the details:</p>
                
                <div class="block-details">
                    <h3 style="color: #0B5FFF; margin-top: 0;">Session Details</h3>
                    <p><strong>Title:</strong> ${block.title}</p>
                    <p><strong>Start Time:</strong> ${startTime}</p>
                    <p><strong>End Time:</strong> ${endTime}</p>
                    ${block.notes ? `<p><strong>Notes:</strong> ${block.notes}</p>` : ''}
                </div>
                
                <div class="actions">
                    <a href="${snoozeUrl}" class="btn btn-snooze">Snooze 10 Minutes</a>
                    <a href="${cancelUrl}" class="btn btn-cancel">Cancel Session</a>
                </div>
                
                <p style="color: #6B7280; font-size: 14px; text-align: center;">
                    Prepare your space and get ready to focus. You've got this! 🎯
                </p>
            </div>
            
            <div class="footer">
                <p>Quiet Hours Scheduler | Helping you maintain focus and productivity</p>
            </div>
        </div>
    </body>
    </html>
  `
}

function generateActionToken(blockId, userId) {
  // Simple token generation - in production, use JWT or more secure method
  const crypto = require('crypto')
  return crypto.createHash('sha256').update(`${blockId}:${userId}:${process.env.SUPABASE_WEBHOOK_SECRET}`).digest('hex')
}

export function verifyActionToken(blockId, userId, token) {
  const expectedToken = generateActionToken(blockId, userId)
  return token === expectedToken
}