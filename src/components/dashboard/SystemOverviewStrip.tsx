import { motion } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle2, Cpu, PowerOff, ShieldCheck } from 'lucide-react'
import { useScadaStore } from '@/store/useScadaStore'

export function SystemOverviewStrip() {
  const equipment = useScadaStore((s) => s.equipment)
  const alarms = useScadaStore((s) => s.alarms)
  const facilities = useScadaStore((s) => s.facilities)
  const activeFacilityId = useScadaStore((s) => s.activeFacilityId)

  const activeFacility = facilities.find((f) => f.id === activeFacilityId) ?? facilities[0]

  const total = equipment.length
  const active = equipment.filter((e) => e.status !== 'offline').length
  const inactive = equipment.filter((e) => e.status === 'offline').length
  const warnings = equipment.filter((e) => e.status === 'warning').length
  const criticalAlarms = alarms.filter((a) => a.severity === 'critical' && !a.acknowledged).length

  const stats = [
    { label: 'Total Equipment', value: total, icon: Cpu, accent: 'text-[#20D6C5]' },
    { label: 'Active Units', value: active, icon: CheckCircle2, accent: 'text-[#36D17C]' },
    { label: 'Inactive / Idle', value: inactive, icon: PowerOff, accent: 'text-[#89949E]' },
    { label: 'Warning State', value: warnings, icon: Activity, accent: 'text-[#FFAD32]' },
    { label: 'Critical Alarms', value: criticalAlarms, icon: AlertTriangle, accent: 'text-[#FF653F]' },
    { label: 'System Uptime', value: `${activeFacility.uptimePercent}%`, icon: ShieldCheck, accent: 'text-[#20D6C5]' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            className="glass-card flex items-center justify-between rounded-2xl px-3.5 py-3 transition-colors hover:border-white/15"
          >
            <div>
              <p className="text-[11px] font-medium text-[#7E8C98]">{stat.label}</p>
              <p className="mt-0.5 font-display text-xl font-semibold text-[#F4F7FA]">
                {stat.value}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
              <Icon className={`h-4 w-4 ${stat.accent}`} strokeWidth={1.8} />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
