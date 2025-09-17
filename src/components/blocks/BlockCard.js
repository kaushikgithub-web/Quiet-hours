import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { motion } from 'framer-motion'
import { 
  ClockIcon, 
  PencilSquareIcon, 
  TrashIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'
import Button from '@/components/ui/Button'

export default function BlockCard({ block, onEdit, onDelete }) {
  const startTime = new Date(block.startTime)
  const endTime = new Date(block.endTime)
  const isBlockPast = isPast(endTime)

  const getDateLabel = (date) => {
    if (isToday(date)) return 'Today'
    if (isTomorrow(date)) return 'Tomorrow'
    return format(date, 'MMM d, yyyy')
  }

  const getStatusColor = () => {
    if (isBlockPast) return 'bg-neutral-100 border-neutral-200'
    if (isToday(startTime)) return 'bg-accent-50 border-accent-200'
    return 'bg-white border-neutral-200'
  }

  const getStatusText = () => {
    if (isBlockPast) return 'Completed'
    if (isToday(startTime)) return 'Today'
    return 'Upcoming'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-lg border p-6 shadow-sm transition-all duration-200 hover:shadow-md ${getStatusColor()}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-neutral-900 truncate">
              {block.title}
            </h3>
            <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
              isBlockPast ? 'bg-neutral-100 text-neutral-700' :
              isToday(startTime) ? 'bg-accent-100 text-accent-800' :
              'bg-primary-100 text-primary-800'
            }`}>
              {getStatusText()}
            </span>
          </div>
          
          <div className="space-y-2 text-sm text-neutral-600">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              <span>{getDateLabel(startTime)}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4" />
              <span>
                {format(startTime, 'h:mm a')} - {format(endTime, 'h:mm a')}
              </span>
            </div>
          </div>

          {block.notes && (
            <p className="mt-3 text-sm text-neutral-600 line-clamp-2">
              {block.notes}
            </p>
          )}
        </div>

        {!isBlockPast && (
          <div className="ml-4 flex flex-col gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onEdit(block)}
              className="p-2"
            >
              <PencilSquareIcon className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => onDelete(block)}
              className="p-2"
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  )
}