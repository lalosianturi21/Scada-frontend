import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCheck, ShieldCheck } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ALARM_TOPICS } from '@/data/millStations'
import { useScadaStore } from '@/store/useScadaStore'
import type { AlarmSeverity } from '@/types/scada'
import { cn } from '@/utils/cn'
import { formatTimestamp } from '@/utils/format'

export function AlarmsPage() {
  const alarms = useScadaStore((s) => s.alarms)
  const acknowledgeAlarm = useScadaStore((s) => s.acknowledgeAlarm)
  const acknowledgeAllAlarms = useScadaStore((s) => s.acknowledgeAllAlarms)
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const [manualFilter, setManualFilter] = useState<AlarmSeverity | 'all' | null>(null)

  const derivedFilter: AlarmSeverity | 'all' =
    tabParam === 'system-error'
      ? 'critical'
      : tabParam === 'warning-log'
        ? 'high'
        : 'all'

  const severityFilter = manualFilter ?? derivedFilter
  const activeTopic = ALARM_TOPICS.find((t) => t.id === tabParam)

  const filtered = alarms.filter(
    (a) => severityFilter === 'all' || a.severity === severityFilter
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-panel rounded-[26px] p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F7FA]">
            {activeTopic ? activeTopic.label : 'Alarms & Event Console'}
          </h1>
          <p className="text-xs text-[#7E8C98]">
            Real-time industrial fault detection, interlocks, and operator acknowledgement
          </p>
        </div>

        <button
          type="button"
          onClick={acknowledgeAllAlarms}
          className="flex items-center gap-2 rounded-full border border-[#20D6C5]/40 bg-[#20D6C5]/15 px-4 py-2 text-xs font-semibold text-[#20D6C5] transition-colors hover:bg-[#20D6C5]/25"
        >
          <CheckCheck className="h-4 w-4" />
          Acknowledge All
        </button>
      </div>

      {/* Severity Filter Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        {(['all', 'critical', 'high', 'medium', 'low', 'info'] as const).map((sev) => (
          <button
            key={sev}
            type="button"
            onClick={() => {
              setManualFilter(sev)
              if (tabParam) setSearchParams({})
            }}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors',
              severityFilter === sev
                ? 'bg-[#F4F7FA] text-[#0B1118]'
                : 'border border-white/10 bg-white/[0.04] text-[#B9C4CE] hover:text-[#F4F7FA]'
            )}
          >
            {sev}
          </button>
        ))}
      </div>

      {/* Alarms List */}
      <div className="mt-5 flex flex-col gap-3">
        {filtered.map((alarm) => {
          const isUnackedCritical = alarm.severity === 'critical' && !alarm.acknowledged
          return (
            <div
              key={alarm.id}
              className={cn(
                'flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center',
                isUnackedCritical
                  ? 'border-[#FF653F]/50 bg-[#FF653F]/10 shadow-[0_0_24px_rgba(255,101,63,0.2)]'
                  : 'border-white/[0.08] bg-white/[0.03]'
              )}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={cn(
                    'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                    isUnackedCritical
                      ? 'border-[#FF653F]/40 bg-[#FF653F]/20 text-[#FF653F]'
                      : 'border-white/10 bg-white/[0.05] text-[#20D6C5]'
                  )}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#7E8C98]">
                      {alarm.id}
                    </span>
                    <StatusBadge status={alarm.severity} pulse={isUnackedCritical} />
                    <span className="text-xs font-semibold text-[#F4F7FA]">{alarm.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#B9C4CE]">{alarm.description}</p>
                  <p className="mt-1.5 text-[11px] text-[#7E8C98]">
                    Source: <span className="text-[#F4F7FA]">{alarm.sourceEquipmentId}</span> (
                    {alarm.sourceEquipmentName}) · {formatTimestamp(alarm.timestamp)}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                {alarm.acknowledged ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#36D17C]/30 bg-[#36D17C]/10 px-3 py-1.5 text-xs font-medium text-[#36D17C]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Acked by {alarm.acknowledgedBy}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlarm(alarm.id)}
                    className="rounded-full bg-[#20D6C5] px-4 py-1.5 text-xs font-semibold text-[#0B1118] shadow-[0_0_16px_rgba(32,214,197,0.4)] transition-transform hover:scale-[1.02]"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
