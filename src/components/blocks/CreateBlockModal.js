import { useState } from 'react'
import { format } from 'date-fns'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

const timezones = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'GMT (London)' },
  { value: 'Europe/Paris', label: 'CET (Paris)' },
  { value: 'Asia/Tokyo', label: 'JST (Tokyo)' },
  { value: 'Asia/Kolkata', label: 'IST (India)' },
  { value: 'Australia/Sydney', label: 'AEDT (Sydney)' },
]

export default function CreateBlockModal({ open, onClose, onSubmit, existingBlock = null }) {
  const [formData, setFormData] = useState({
    title: existingBlock?.title || '',
    startDate: existingBlock ? format(new Date(existingBlock.startTime), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    startTime: existingBlock ? format(new Date(existingBlock.startTime), 'HH:mm') : '09:00',
    endDate: existingBlock ? format(new Date(existingBlock.endTime), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
    endTime: existingBlock ? format(new Date(existingBlock.endTime), 'HH:mm') : '10:00',
    timezone: existingBlock?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    notes: existingBlock?.notes || '',
    reminderOffsetMinutes: existingBlock?.reminderOffsetMinutes || 10,
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    try {
      // Validate form
      const newErrors = {}
      if (!formData.title.trim()) newErrors.title = 'Title is required'
      if (!formData.startDate) newErrors.startDate = 'Start date is required'
      if (!formData.startTime) newErrors.startTime = 'Start time is required'
      if (!formData.endDate) newErrors.endDate = 'End date is required'
      if (!formData.endTime) newErrors.endTime = 'End time is required'

      // Check if end time is after start time
      const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`)
      const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`)
      
      if (endDateTime <= startDateTime) {
        newErrors.endTime = 'End time must be after start time'
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors)
        setLoading(false)
        return
      }

      const blockData = {
        title: formData.title.trim(),
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        timezone: formData.timezone,
        notes: formData.notes.trim(),
        reminderOffsetMinutes: parseInt(formData.reminderOffsetMinutes),
      }

      await onSubmit(blockData)
      onClose()
    } catch (error) {
      setErrors({ general: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existingBlock ? 'Edit Study Block' : 'Create New Study Block'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {errors.general && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{errors.general}</p>
          </div>
        )}

        <Input
          label="Block Title"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="e.g., Morning Study Session"
          required
          error={errors.title}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Input
            label="Start Date"
            type="date"
            value={formData.startDate}
            onChange={(e) => handleChange('startDate', e.target.value)}
            required
            error={errors.startDate}
          />
          
          <Input
            label="Start Time"
            type="time"
            value={formData.startTime}
            onChange={(e) => handleChange('startTime', e.target.value)}
            required
            error={errors.startTime}
          />
          
          <Input
            label="End Date"
            type="date"
            value={formData.endDate}
            onChange={(e) => handleChange('endDate', e.target.value)}
            required
            error={errors.endDate}
          />
          
          <Input
            label="End Time"
            type="time"
            value={formData.endTime}
            onChange={(e) => handleChange('endTime', e.target.value)}
            required
            error={errors.endTime}
          />
        </div>

        <div>
          <label className="block text-sm font-medium leading-6 text-neutral-900 mb-2">
            Timezone
          </label>
          <select
            value={formData.timezone}
            onChange={(e) => handleChange('timezone', e.target.value)}
            className="block w-full rounded-md border-0 py-2 px-3 text-neutral-900 shadow-sm ring-1 ring-inset ring-neutral-300 focus:ring-2 focus:ring-inset focus:ring-primary-600"
          >
            {timezones.map((tz) => (
              <option key={tz.value} value={tz.value}>
                {tz.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium leading-6 text-neutral-900 mb-2">
            Reminder Offset (minutes before)
          </label>
          <select
            value={formData.reminderOffsetMinutes}
            onChange={(e) => handleChange('reminderOffsetMinutes', e.target.value)}
            className="block w-full rounded-md border-0 py-2 px-3 text-neutral-900 shadow-sm ring-1 ring-inset ring-neutral-300 focus:ring-2 focus:ring-inset focus:ring-primary-600"
          >
            <option value={5}>5 minutes</option>
            <option value={10}>10 minutes</option>
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
            <option value={60}>1 hour</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium leading-6 text-neutral-900 mb-2">
            Notes (optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Add any notes about this study session..."
            rows={3}
            className="block w-full rounded-md border-0 py-2 px-3 text-neutral-900 shadow-sm ring-1 ring-inset ring-neutral-300 focus:ring-2 focus:ring-inset focus:ring-primary-600"
          />
        </div>

        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {existingBlock ? 'Update Block' : 'Create Block'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}