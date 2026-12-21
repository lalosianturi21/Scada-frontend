import { motion } from 'framer-motion'
import { Check, SlidersHorizontal, Wrench } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { MAINTENANCE_TOPICS } from '@/data/millStations'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

export function MaintenancePage() {
  const tasks = useScadaStore((s) => s.tasks)
  const toggleTaskComplete = useScadaStore((s) => s.toggleTaskComplete)
  const [searchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTopic = MAINTENANCE_TOPICS.find((t) => t.id === tabParam)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-panel rounded-[26px] p-5 md:p-6"
    >
      <div className="flex items-center gap-2.5">
        <SlidersHorizontal className="h-5 w-5 text-[#20D6C5]" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F7FA]">
            {activeTopic ? activeTopic.label : 'Preventive Maintenance & Work Orders'}
          </h1>
          <p className="text-xs text-[#7E8C98]">
            Scheduled calibration, interlock audits, and field service tasks
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="glass-card flex items-start justify-between gap-4 rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleTaskComplete(task.id)}
                className={cn(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
                  task.completed
                    ? 'border-[#20D6C5] bg-[#20D6C5] text-[#0B1118]'
                    : 'border-white/25'
                )}
              >
                {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
              </button>
              <div>
                <p
                  className={cn(
                    'text-sm font-semibold',
                    task.completed ? 'text-[#7E8C98] line-through' : 'text-[#F4F7FA]'
                  )}
                >
                  {task.title}
                </p>
                <p className="mt-1 text-xs text-[#B9C4CE]">{task.description}</p>
                <p className="mt-2 text-[11px] text-[#7E8C98]">{task.timestamp}</p>
              </div>
            </div>

            <Wrench className="h-4 w-4 shrink-0 text-[#7E8C98]" />
          </div>
        ))}
      </div>
    </motion.div>
  )
}
