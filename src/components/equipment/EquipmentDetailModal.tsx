import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Cpu, Droplets, Gauge, Thermometer, X, Zap } from 'lucide-react'
import { EquipmentVesselSvg } from '@/components/equipment/EquipmentVesselSvg'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useScadaStore } from '@/store/useScadaStore'
import { formatTimestamp } from '@/utils/format'

export function EquipmentDetailModal() {
  const selectedId = useScadaStore((s) => s.selectedEquipmentId)
  const selectEquipment = useScadaStore((s) => s.selectEquipment)
  const equipment = useScadaStore((s) => s.equipment)

  const unit = equipment.find((e) => e.id === selectedId)

  return (
    <AnimatePresence>
      {unit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => selectEquipment(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#101A23]/95 p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => selectEquipment(null)}
              aria-label="Close modal"
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[#B9C4CE] hover:text-[#F4F7FA]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <EquipmentVesselSvg
                  id={`${unit.id}-modal`}
                  status={unit.status}
                  operatingLoad={unit.operatingLoad}
                  stateLabel={unit.stateLabel}
                  badgeCount={unit.badgeCount}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-bold text-[#F4F7FA]">{unit.id}</span>
                  <StatusBadge status={unit.status} pulse={unit.status === 'critical'} />
                </div>
                <h3 className="mt-1 text-base font-semibold text-[#F4F7FA]">{unit.name}</h3>
                <p className="text-xs text-[#7E8C98]">{unit.subtitle}</p>

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#B9C4CE]">
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5">
                    {unit.protocol}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5">
                    {unit.manufacturer}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5">
                    FW {unit.firmware}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Sensor Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#7E8C98]">
                  <Thermometer className="h-3.5 w-3.5 text-[#20D6C5]" />
                  Temp
                </div>
                <p className="mt-1 font-display text-lg font-semibold text-[#F4F7FA]">
                  {unit.temperature.toFixed(1)}°C
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#7E8C98]">
                  <Gauge className="h-3.5 w-3.5 text-[#20D6C5]" />
                  Pressure
                </div>
                <p className="mt-1 font-display text-lg font-semibold text-[#F4F7FA]">
                  {unit.pressure.toFixed(1)} bar
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#7E8C98]">
                  <Droplets className="h-3.5 w-3.5 text-[#20D6C5]" />
                  Flow
                </div>
                <p className="mt-1 font-display text-lg font-semibold text-[#F4F7FA]">
                  {unit.flowRate.toFixed(0)} L/m
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#7E8C98]">
                  <Zap className="h-3.5 w-3.5 text-[#20D6C5]" />
                  Voltage
                </div>
                <p className="mt-1 font-display text-lg font-semibold text-[#F4F7FA]">
                  {unit.voltage.toFixed(0)} V
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#7E8C98]">
              <span className="flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[#20D6C5]" />
                Last telemetry: {formatTimestamp(unit.lastUpdated)}
              </span>
              <span className="flex items-center gap-1.5 text-[#36D17C]">
                <Activity className="h-3.5 w-3.5" />
                Load {unit.operatingLoad}%
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
