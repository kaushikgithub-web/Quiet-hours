import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { updateBlock, deleteBlock, createAuditLog, getBlock } from '@/lib/mongodb'

export async function PUT(request, { params }) {
  try {
    const supabase = createServerClient()
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader) {
      return NextResponse.json({ error: 'Missing authorization header' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error } = await supabase.auth.getUser(token)
    
    if (error || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const blockData = await request.json()
    const result = await updateBlock(params.id, user.id, blockData)

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Block not found' }, { status: 404 })
    }

    // Create audit log
    await createAuditLog(user.id, 'block_updated', { blockId: params.id })

    // Trigger scheduler webhook to reschedule
    try {
      const updatedBlock = await getBlock(params.id)
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/supabase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-supabase-signature': 'internal'
        },
        body: JSON.stringify({
          type: 'UPDATE',
          table: 'blocks',
          record: updatedBlock
        })
      })
    } catch (webhookError) {
      console.error('Error triggering scheduler webhook:', webhookError)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating block:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    const supabase = createServerClient()
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader) {
      return NextResponse.json({ error: 'Missing authorization header' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error } = await supabase.auth.getUser(token)
    
    if (error || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const result = await deleteBlock(params.id, user.id)

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Block not found' }, { status: 404 })
    }

    // Create audit log
    await createAuditLog(user.id, 'block_deleted', { blockId: params.id })

    // Trigger scheduler webhook to cancel scheduled job
    try {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/supabase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-supabase-signature': 'internal'
        },
        body: JSON.stringify({
          type: 'DELETE',
          table: 'blocks',
          record: { _id: params.id, userId: user.id }
        })
      })
    } catch (webhookError) {
      console.error('Error triggering scheduler webhook:', webhookError)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting block:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}