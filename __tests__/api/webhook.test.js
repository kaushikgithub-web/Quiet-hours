import { POST } from '@/app/api/webhook/supabase/route'
import { NextRequest } from 'next/server'

jest.mock('@/scheduler/agenda', () => ({
  scheduleReminder: jest.fn(() => Promise.resolve()),
  cancelReminder: jest.fn(() => Promise.resolve(1)),
  rescheduleReminder: jest.fn(() => Promise.resolve()),
}))

jest.mock('@/lib/mongodb', () => ({
  createAuditLog: jest.fn(() => Promise.resolve()),
}))

describe('/api/webhook/supabase', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.SUPABASE_WEBHOOK_SECRET = 'test-secret'
  })

  it('should handle INSERT events for blocks', async () => {
    const payload = {
      type: 'INSERT',
      table: 'blocks',
      record: {
        _id: 'test-block-1',
        userId: 'user-123',
        title: 'Test Block',
        startTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        reminderOffsetMinutes: 10
      }
    }

    const request = new NextRequest('http://localhost/api/webhook/supabase', {
      method: 'POST',
      headers: {
        'x-supabase-signature': 'test-secret',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('should handle UPDATE events for blocks', async () => {
    const payload = {
      type: 'UPDATE',
      table: 'blocks',
      record: {
        _id: 'test-block-1',
        userId: 'user-123',
        title: 'Updated Test Block',
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        reminderOffsetMinutes: 15
      }
    }

    const request = new NextRequest('http://localhost/api/webhook/supabase', {
      method: 'POST',
      headers: {
        'x-supabase-signature': 'test-secret',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('should handle DELETE events for blocks', async () => {
    const payload = {
      type: 'DELETE',
      table: 'blocks',
      record: {
        _id: 'test-block-1',
        userId: 'user-123'
      }
    }

    const request = new NextRequest('http://localhost/api/webhook/supabase', {
      method: 'POST',
      headers: {
        'x-supabase-signature': 'test-secret',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('should reject requests with invalid signatures', async () => {
    const payload = {
      type: 'INSERT',
      table: 'blocks',
      record: { _id: 'test' }
    }

    const request = new NextRequest('http://localhost/api/webhook/supabase', {
      method: 'POST',
      headers: {
        'x-supabase-signature': 'invalid-signature',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const response = await POST(request)

    expect(response.status).toBe(401)
  })

  it('should ignore non-block table events', async () => {
    const payload = {
      type: 'INSERT',
      table: 'users',
      record: { id: 'user-123' }
    }

    const request = new NextRequest('http://localhost/api/webhook/supabase', {
      method: 'POST',
      headers: {
        'x-supabase-signature': 'test-secret',
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })
})