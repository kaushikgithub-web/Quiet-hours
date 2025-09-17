import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserBlocks, createBlock, createAuditLog, createOrUpdateUser, getUserBySupabaseId } from '@/lib/mongodb'

export async function GET(request) {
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

    const blocks = await getUserBlocks(user.id)
    
    return NextResponse.json({ blocks })
  } catch (error) {
    console.error('Error fetching blocks:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request) {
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

    // Ensure user exists in MongoDB
    await createOrUpdateUser(user.id, {
      email: user.email,
      name: user.user_metadata?.name || user.email.split('@')[0]
    })

    const blockData = await request.json()
    const block = await createBlock({
      ...blockData,
      userId: user.id
    })

    // Create audit log
    await createAuditLog(user.id, 'block_created', { blockId: block._id })

    // Trigger scheduler webhook (this would normally be done via Supabase webhook)
    try {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/supabase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-supabase-signature': 'internal'
        },
        body: JSON.stringify({
          type: 'INSERT',
          table: 'blocks',
          record: block
        })
      })
    } catch (webhookError) {
      console.error('Error triggering scheduler webhook:', webhookError)
      // Don't fail the request if webhook fails
    }

    return NextResponse.json({ block })
  } catch (error) {
    console.error('Error creating block:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}