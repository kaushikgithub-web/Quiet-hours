'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, isToday, isAfter } from 'date-fns'
import {
  PlusIcon,
  ClockIcon,
  CalendarIcon,
  BellIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import Layout from '@/components/ui/Layout'
import Button from '@/components/ui/Button'
import CreateBlockModal from '@/components/blocks/CreateBlockModal'
import BlockCard from '@/components/blocks/BlockCard'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [blocks, setBlocks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingBlock, setEditingBlock] = useState(null)

  const [stats, setStats] = useState({
    today: 0,
    upcoming: 0,
    completed: 0,
    nextBlockTime: null
  })

  // 🔹 Fetch user + blocks
  useEffect(() => {
    const init = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (error || !data.user) {
        window.location.href = '/'
        return
      }
      setUser(data.user)
      fetchBlocks()
    }
    init()
  }, [])

  // 🔹 Fetch blocks from API
  const fetchBlocks = async () => {
    try {
      setLoading(true)
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token

      const res = await fetch('/api/blocks', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (res.ok) {
        const json = await res.json()
        setBlocks(json.blocks || [])
        calculateStats(json.blocks || [])
      }
    } catch (err) {
      console.error('Error fetching blocks:', err)
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Stats calculation
  const calculateStats = (list) => {
    const now = new Date()

    const todayBlocks = list.filter(b => isToday(new Date(b.startTime)))
    const upcoming = list.filter(b => isAfter(new Date(b.startTime), now))
    const completed = list.filter(b => new Date(b.endTime) < now)

    const nextBlock = upcoming.sort(
      (a, b) => new Date(a.startTime) - new Date(b.startTime)
    )[0]

    setStats({
      today: todayBlocks.length,
      upcoming: upcoming.length,
      completed: completed.length,
      nextBlockTime: nextBlock ? nextBlock.startTime : null
    })
  }

  // 🔹 Block actions
  const handleSaveBlock = async (data) => {
    const { data: sessionData } = await supabase.auth.getSession()
    const token = sessionData.session?.access_token

    const method = editingBlock ? 'PUT' : 'POST'
    const url = editingBlock ? `/api/blocks/${editingBlock.id}` : '/api/blocks'

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    })

    if (res.ok) {
      await fetchBlocks()
      setShowModal(false)
      setEditingBlock(null)
    }
  }

  const handleDeleteBlock = async (block) => {
    if (!confirm('Are you sure?')) return

    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token

    const res = await fetch(`/api/blocks/${block.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })

    if (res.ok) fetchBlocks()
  }

  const getNextBlockMessage = () => {
    if (!stats.nextBlockTime) return 'No upcoming blocks'
    const next = new Date(stats.nextBlockTime)
    const diffMin = Math.floor((next - new Date()) / 60000)

    if (diffMin < 60) return `Next block in ${diffMin} min`
    if (diffMin < 1440) return `Next block in ${Math.floor(diffMin / 60)} hrs`
    return `Next block on ${format(next, 'MMM d')}`
  }

  // 🔹 UI while loading
  if (loading) {
    return (
      <Layout currentPath="/dashboard">
        <p className="text-center text-neutral-500">Loading blocks...</p>
      </Layout>
    )
  }

  const todayBlocks = blocks.filter(b => isToday(new Date(b.startTime)))
  const upcomingBlocks = blocks.filter(
    b => isAfter(new Date(b.startTime), new Date()) && !isToday(new Date(b.startTime))
  )

  return (
    <Layout currentPath="/dashboard">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
            <p className="text-neutral-600">Welcome back 👋</p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <PlusIcon className="h-5 w-5 mr-2" />
            New Block
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={<CalendarIcon className="h-8 w-8 text-blue-600" />} label="Today's Blocks" value={stats.today} />
          <StatCard icon={<ClockIcon className="h-8 w-8 text-purple-600" />} label="Upcoming" value={stats.upcoming} />
          <StatCard icon={<CheckCircleIcon className="h-8 w-8 text-green-600" />} label="Completed" value={stats.completed} />
          <StatCard icon={<BellIcon className="h-8 w-8 text-yellow-500" />} label="Next Alert" value={getNextBlockMessage()} />
        </div>

        {/* Today's Blocks */}
        {todayBlocks.length > 0 && (
          <Section title="Today's Focus Sessions">
            {todayBlocks.map(block => (
              <BlockCard key={block.id} block={block} onEdit={setEditingBlock} onDelete={handleDeleteBlock} />
            ))}
          </Section>
        )}

        {/* Upcoming */}
        {upcomingBlocks.length > 0 && (
          <Section title="Upcoming Sessions">
            {upcomingBlocks.slice(0, 4).map(block => (
              <BlockCard key={block.id} block={block} onEdit={setEditingBlock} onDelete={handleDeleteBlock} />
            ))}
            {upcomingBlocks.length > 4 && (
              <div className="mt-4 text-center">
                <Button variant="secondary" onClick={() => (window.location.href = '/blocks')}>
                  View All
                </Button>
              </div>
            )}
          </Section>
        )}

        {/* Empty */}
        {blocks.length === 0 && (
          <div className="text-center py-12">
            <ClockIcon className="mx-auto h-12 w-12 text-neutral-400" />
            <p className="mt-2 text-lg font-semibold text-neutral-900">No blocks yet</p>
            <p className="text-neutral-500">Start by creating your first session</p>
            <Button className="mt-4" onClick={() => setShowModal(true)}>Create Block</Button>
          </div>
        )}
      </div>

      {/* Single Modal (handles both create + edit) */}
      <CreateBlockModal
        open={showModal || !!editingBlock}
        onClose={() => {
          setShowModal(false)
          setEditingBlock(null)
        }}
        onSubmit={handleSaveBlock}
        existingBlock={editingBlock}
      />
    </Layout>
  )
}

// 🔹 Small helper components
function StatCard({ icon, label, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-lg shadow-sm border"
    >
      <div className="flex items-center">
        {icon}
        <div className="ml-4">
          <p className="text-sm text-neutral-600">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </div>
    </motion.div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-neutral-900 mb-4">{title}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{children}</div>
    </div>
  )
}
