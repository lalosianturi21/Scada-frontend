import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckSquare,
  ListChecks,
  Plus,
  Radio,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

type PanelTab = 'tasks' | 'alerts' | 'events'
type TaskFilter = 'all' | 'today' | 'overdue'

export function RightPanel() {
  const navigate = useNavigate()
  const suggestions = useScadaStore((s) => s.suggestions)
  const clearSuggestions = useScadaStore((s) => s.clearSuggestions)
  const selectEquipment = useScadaStore((s) => s.selectEquipment)

  const tasks = useScadaStore((s) => s.tasks)
  const toggleTaskComplete = useScadaStore((s) => s.toggleTaskComplete)
  const deleteTask = useScadaStore((s) => s.deleteTask)
  const addTask = useScadaStore((s) => s.addTask)

  const alarms = useScadaStore((s) => s.alarms)
  const acknowledgeAlarm = useScadaStore((s) => s.acknowledgeAlarm)
  const events = useScadaStore((s) => s.events)

  const [sugIndex, setSugIndex] = useState(0)
  const [activeTab, setActiveTab] = useState<PanelTab>('tasks')
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all')

  const currentSug = suggestions[sugIndex % Math.max(suggestions.length, 1)]

  const filteredTasks = tasks.filter((t) => {
    if (taskFilter === 'all') return true
    return t.filterGroup === taskFilter
  })

  const unackAlarms = alarms.filter((a) => !a.acknowledged)

  return (
    <div className="flex flex-col gap-4">
      {/* Top Card: System Suggestions (matches reference right-top panel) */}
      <motion.section
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="glass-panel rounded-[24px] p-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F4F7FA]" />
            <h2 className="font-display text-sm font-semibold text-[#F4F7FA]">
              System Suggestions
            </h2>
          </div>
          {suggestions.length > 0 && (
            <button
              type="button"
              onClick={clearSuggestions}
              className="text-[11px] font-medium text-[#7E8C98] transition-colors hover:text-[#F4F7FA]"
            >
              Clear All
            </button>
          )}
        </div>

        {currentSug ? (
          <>
            <p className="mt-3 text-xs leading-relaxed text-[#B9C4CE]">
              <span className="font-semibold text-[#F4F7FA]">{currentSug.title}: </span>
              {currentSug.description}
            </p>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSugIndex((i) => (i - 1 + suggestions.length) % suggestions.length)
                  }
                  aria-label="Previous suggestion"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#B9C4CE] hover:border-[#20D6C5]/40 hover:text-[#F4F7FA]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSugIndex((i) => (i + 1) % suggestions.length)}
                  aria-label="Next suggestion"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#B9C4CE] hover:border-[#20D6C5]/40 hover:text-[#F4F7FA]"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (currentSug.targetEquipmentId) {
                    selectEquipment(currentSug.targetEquipmentId)
                  }
                }}
                className="flex items-center gap-1.5 text-xs font-medium text-[#F4F7FA] transition-colors hover:text-[#20D6C5]"
              >
                <ArrowUpRight className="h-3.5 w-3.5 text-[#20D6C5]" />
                {currentSug.actionLabel}
              </button>
            </div>
          </>
        ) : (
          <p className="mt-3 text-xs text-[#7E8C98]">
            No active optimization suggestions. All loops balanced.
          </p>
        )}
      </motion.section>

      {/* Bottom Card: Tasks / Active Alerts / Recent Events */}
      <motion.section
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="glass-panel flex max-h-[540px] flex-col rounded-[24px] p-5"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[#20D6C5]" />
            <h2 className="font-display text-sm font-semibold text-[#F4F7FA]">
              Operations Feed
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/alarms')}
              className="flex items-center gap-1 text-[11px] text-[#B9C4CE] hover:text-[#20D6C5]"
            >
              <ArrowUpRight className="h-3 w-3" />
              See All
            </button>
            <button
              type="button"
              onClick={() =>
                addTask('Manual Sensor Check', 'Verify secondary loop telemetry drift.')
              }
              className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#F4F7FA] hover:border-[#20D6C5]/40"
            >
              <Plus className="h-3 w-3 text-[#20D6C5]" />
              Add New
            </button>
          </div>
        </div>

        {/* Section Switcher: Tasks / Alerts / Events */}
        <div className="mt-3 flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/25 p-1">
          {(
            [
              { id: 'tasks', label: `Tasks (${tasks.length})` },
              { id: 'alerts', label: `Alerts (${unackAlarms.length})` },
              { id: 'events', label: `Events (${events.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 rounded-full py-1 text-[11px] font-medium transition-all',
                activeTab === tab.id
                  ? 'bg-[#F4F7FA] text-[#0B1118] shadow'
                  : 'text-[#89949E] hover:text-[#F4F7FA]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub-filter pills when Tasks is active */}
        {activeTab === 'tasks' && (
          <div className="mt-3 flex items-center gap-2">
            {(
              [
                { id: 'all', label: `All ${tasks.length}` },
                { id: 'today', label: `Today ${tasks.filter((t) => t.filterGroup === 'today').length}` },
                {
                  id: 'overdue',
                  label: `Overdue ${tasks.filter((t) => t.filterGroup === 'overdue').length}`,
                },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setTaskFilter(pill.id)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
                  taskFilter === pill.id
                    ? 'bg-white/15 text-[#F4F7FA]'
                    : 'text-[#7E8C98] hover:text-[#B9C4CE]'
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>
        )}

        {/* Independent Scrollable List */}
        <div className="mt-3 flex flex-1 flex-col gap-2.5 overflow-y-auto pr-1">
          {activeTab === 'tasks' &&
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-2xl border border-white/[0.07] bg-black/35 p-3.5 transition-colors hover:border-white/15"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleTaskComplete(task.id)}
                    className="flex items-center gap-2 text-left"
                  >
                    <span
                      className={cn(
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                        task.completed
                          ? 'border-[#20D6C5] bg-[#20D6C5] text-[#0B1118]'
                          : 'border-white/25 bg-transparent'
                      )}
                    >
                      {task.completed && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    </span>
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        task.completed ? 'text-[#7E8C98] line-through' : 'text-[#F4F7FA]'
                      )}
                    >
                      {task.title}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    {task.badges.map((b) => (
                      <span
                        key={b.label}
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          b.variant === 'critical' && 'bg-[#FF653F] text-white',
                          b.variant === 'system' && 'bg-[#FFAD32] text-[#0B1118]',
                          b.variant === 'todo' && 'bg-white/15 text-[#B9C4CE]',
                          b.variant === 'success' && 'bg-[#36D17C]/20 text-[#36D17C]'
                        )}
                      >
                        {b.label}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-1.5 text-[11px] leading-relaxed text-[#7E8C98]">
                  {task.description}
                </p>

                <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#7E8C98]">
                  <span>{task.timestamp}</span>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                    className="text-[#7E8C98] transition-colors hover:text-[#FF653F]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {activeTab === 'alerts' &&
            alarms.map((alarm) => (
              <div
                key={alarm.id}
                className={cn(
                  'rounded-2xl border p-3.5 transition-colors',
                  alarm.severity === 'critical' && !alarm.acknowledged
                    ? 'border-[#FF653F]/40 bg-[#FF653F]/10 shadow-[0_0_16px_rgba(255,101,63,0.15)]'
                    : 'border-white/[0.07] bg-black/35'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        alarm.severity === 'critical' ? 'text-[#FF653F]' : 'text-[#FFAD32]'
                      )}
                    />
                    <span className="text-xs font-semibold text-[#F4F7FA]">{alarm.title}</span>
                  </div>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium uppercase text-[#B9C4CE]">
                    {alarm.severity}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#7E8C98]">{alarm.description}</p>
                <div className="mt-2.5 flex items-center justify-between text-[10px]">
                  <span className="text-[#7E8C98]">{alarm.sourceEquipmentId}</span>
                  {alarm.acknowledged ? (
                    <span className="flex items-center gap-1 text-[#36D17C]">
                      <CheckSquare className="h-3 w-3" /> Acked
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => acknowledgeAlarm(alarm.id)}
                      className="font-semibold text-[#20D6C5] hover:underline"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}

          {activeTab === 'events' &&
            events.map((evt) => (
              <div
                key={evt.id}
                className="rounded-2xl border border-white/[0.07] bg-black/35 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Radio className="h-3.5 w-3.5 text-[#20D6C5]" />
                    <span className="text-xs font-semibold text-[#F4F7FA]">{evt.title}</span>
                  </div>
                  <span className="text-[10px] text-[#7E8C98]">{evt.timestamp}</span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#7E8C98]">{evt.description}</p>
                <p className="mt-1.5 text-[10px] font-medium text-[#36A9B5]">Source: {evt.source}</p>
              </div>
            ))}
        </div>
      </motion.section>
    </div>
  )
}
