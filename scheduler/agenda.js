// This file provides the scheduler functions for import by API routes
const { scheduleReminder, cancelReminder, rescheduleReminder } = require('./index')

module.exports = {
  scheduleReminder,
  cancelReminder,
  rescheduleReminder
}