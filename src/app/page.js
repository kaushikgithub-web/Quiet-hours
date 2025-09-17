'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  ClockIcon, BellIcon, 
  CalendarDaysIcon, ShieldCheckIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline'
import Button from '../components/ui/Button'
import { signInWithEmail, signUpWithEmail } from '@/lib/supabase'

const features = [
  { name: 'Smart Scheduling', description: 'Plan your quiet hours with intelligent scheduling that respects your timezone and preferences.', icon: ClockIcon },
  { name: 'Proactive Reminders', description: 'Get notified 10 minutes before your session starts, with options to snooze or cancel.', icon: BellIcon },
  { name: 'Calendar Integration', description: 'View your study blocks in an intuitive calendar interface with multiple view options.', icon: CalendarDaysIcon },
  { name: 'Secure & Private', description: 'Your data is encrypted and stored securely. We respect your privacy and focus time.', icon: ShieldCheckIcon },
]

const testimonials = [
  { content: "This app has transformed how I approach deep work. The reminders are perfectly timed and the interface is beautiful.", author: "Sarah Chen", role: "Software Developer" },
  { content: "Finally, a scheduling tool that understands the importance of focus time. The email reminders are a game-changer.", author: "Marcus Rodriguez", role: "Graduate Student" },
]

export default function Home() {
  const [authMode, setAuthMode] = useState('signin')
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '', name: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (authMode === 'signup') {
        await signUpWithEmail(formData.email, formData.password, { name: formData.name })
        setError('✅ Check your email for the confirmation link!')
      } else {
        await signInWithEmail(formData.email, formData.password)
        window.location.href = '/dashboard'
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-white text-neutral-900">
      {/* Hero Section */}
      <div className="relative px-6 pt-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold sm:text-6xl"
          >
            Master Your Focus with 
            <span className="text-blue-600"> Quiet Hours</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-lg text-gray-600"
          >
            Schedule your deep work sessions and receive intelligent reminders. 
            Build better focus habits with our beautifully designed productivity scheduler.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-10 flex items-center justify-center gap-4"
          >
            <Button 
              size="lg"
              onClick={() => { setAuthMode('signup'); setShowAuthModal(true) }}
              className="group"
            >
              Get Started Free
              <ArrowRightIcon className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            
            <Button 
              variant="secondary" 
              size="lg"
              onClick={() => { setAuthMode('signin'); setShowAuthModal(true) }}
            >
              Sign In
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-24 sm:py-32 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-base font-semibold text-blue-600">Everything you need</h2>
            <p className="mt-2 text-3xl font-bold sm:text-4xl">Focus better with intelligent scheduling</p>
            <p className="mt-4 text-lg text-gray-600">Smart scheduling with proactive notifications to help you maintain deep focus.</p>
          </div>
          <div className="grid gap-12 sm:grid-cols-2">
            {features.map((feature) => (
              <motion.div 
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex flex-col"
              >
                <dt className="flex items-center gap-x-3 text-lg font-semibold">
                  <feature.icon className="h-6 w-6 text-blue-600" />
                  {feature.name}
                </dt>
                <dd className="mt-2 text-gray-600">{feature.description}</dd>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold">Loved by productivity enthusiasts</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-2xl p-6 shadow ring-1 ring-gray-200 bg-gray-50"
              >
                <blockquote className="text-gray-900">“{t.content}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-4">
                  <div className="h-10 w-10 flex items-center justify-center rounded-full bg-blue-100">
                    <span className="text-sm font-semibold text-blue-600">
                      {t.author.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold">{t.author}</div>
                    <div className="text-gray-600">{t.role}</div>
                  </div>
                </figcaption>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-24 text-center text-white">
        <h2 className="text-3xl font-bold sm:text-4xl">Ready to boost your productivity?</h2>
        <p className="mt-4 text-lg max-w-2xl mx-auto text-blue-100">
          Join thousands of users who have transformed their focus habits with Quiet Hours Scheduler.
        </p>
        <div className="mt-8">
          <Button 
            size="lg"
            variant="secondary"
            onClick={() => { setAuthMode('signup'); setShowAuthModal(true) }}
          >
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm rounded-lg bg-white p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold mb-4">
              {authMode === 'signin' ? 'Sign in to your account' : 'Create your account'}
            </h3>
            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === 'signup' && (
                <input
                  type="text"
                  placeholder="Full name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full rounded-md border px-3 py-2 shadow-sm focus:ring-2 focus:ring-blue-600"
                  required
                />
              )}
              <input
                type="email"
                placeholder="Email address"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full rounded-md border px-3 py-2 shadow-sm focus:ring-2 focus:ring-blue-600"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full rounded-md border px-3 py-2 shadow-sm focus:ring-2 focus:ring-blue-600"
                required
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" loading={loading} className="w-full">
                {authMode === 'signin' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="text-sm text-blue-600 hover:underline"
              >
                {authMode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
