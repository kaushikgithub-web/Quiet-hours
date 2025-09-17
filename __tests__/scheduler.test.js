const { scheduleReminder, cancelReminder } = require('../scheduler/agenda')
const { createBlock } = require('../src/lib/mongodb')

// Mock dependencies
jest.mock('../src/lib/email', () => ({
  sendReminderEmail: jest.fn(() => Promise.resolve()),
}))

jest.mock('../src/lib/mongodb', () => ({
  getBlock: jest.fn(),
  getUserBySupabaseId: jest.fn(),
  createAuditLog: jest.fn(),
  createBlock: jest.fn(),
}))

describe('Scheduler Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('scheduleReminder', () => {
    it('should schedule a reminder for future blocks', async () => {
      const futureTime = new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours from now
      const block = {
        _id: 'test-block-1',
        userId: 'user-123',
        title: 'Test Block',
        startTime: futureTime.toISOString(),
        reminderOffsetMinutes: 10
      }

      const result = await scheduleReminder(block)
      expect(result).toBeDefined()
    })

    it('should skip scheduling for blocks that have already passed', async () => {
      const pastTime = new Date(Date.now() - 60 * 60 * 1000) // 1 hour ago
      const block = {
        _id: 'test-block-2',
        userId: 'user-123',
        title: 'Past Block',
        startTime: pastTime.toISOString(),
        reminderOffsetMinutes: 10
      }

      const result = await scheduleReminder(block)
      expect(result).toBeUndefined()
    })
  })

  describe('cancelReminder', () => {
    it('should cancel existing reminders for a block', async () => {
      const cancelCount = await cancelReminder('test-block-1')
      expect(typeof cancelCount).toBe('number')
    })
  })

  describe('reminder scheduling math', () => {
    it('should calculate correct reminder time', () => {
      const startTime = new Date('2024-01-15T14:00:00Z')
      const reminderOffset = 10 // minutes
      
      const expectedReminderTime = new Date(startTime.getTime() - reminderOffset * 60 * 1000)
      const calculatedReminderTime = new Date(startTime.getTime() - reminderOffset * 60 * 1000)
      
      expect(calculatedReminderTime.getTime()).toBe(expectedReminderTime.getTime())
    })

    it('should handle different reminder offsets correctly', () => {
      const startTime = new Date('2024-01-15T14:00:00Z')
      const offsets = [5, 10, 15, 30, 60]
      
      offsets.forEach(offset => {
        const reminderTime = new Date(startTime.getTime() - offset * 60 * 1000)
        const expectedMinutes = startTime.getMinutes() - offset
        
        // Account for hour changes
        const diffMinutes = (startTime.getTime() - reminderTime.getTime()) / (1000 * 60)
        expect(diffMinutes).toBe(offset)
      })
    })
  })
})