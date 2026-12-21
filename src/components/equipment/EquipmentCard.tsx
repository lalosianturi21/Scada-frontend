import { motion } from 'framer-motion'
import { MoreHorizontal } from 'lucide-react'
import { EquipmentVesselSvg } from '@/components/equipment/EquipmentVesselSvg'
import { useScadaStore } from '@/store/useScadaStore'
import type { EquipmentUnit } from '@/types/scada'
import { cn } from '@/utils/cn'
import { formatShortDate } from '@/utils/format'

interface EquipmentCardProps {
  unit: EquipmentUnit
  index?: number
}

const GLOW_MAP = {
  normal: 'card-glow-normal',
  warning: 'card-glow-warning',
  critical: 'card-glow-critical',
  offline: 'card-glow-offline',
}

export function EquipmentCard({ unit, index = 0 }: EquipmentCardProps) {
  const selectEquipment = useScadaStore((s) => s.selectEquipment)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.3) }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={() => selectEquipment(unit.id)}
      className={cn(
        'group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border p-4 transition-all duration-300 hover:border-white/25 hover:shadow-[0_16px_36px_rgba(0,0,0,0.55)]',
        GLOW_MAP[unit.status]
      )}
    >
      {/* Top Row: ID & More Button */}
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-semibold tracking-wide text-[#F4F7FA]">
          {unit.id}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            selectEquipment(unit.id)
          }}
          aria-label={`Inspect ${unit.id}`}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[#B9C4CE] transition-colors group-hover:border-[#20D6C5]/40 group-hover:text-[#F4F7FA]"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center 3D-Styled Industrial Vessel */}
      <div className="my-3">
        <EquipmentVesselSvg
          id={unit.id}
          status={unit.status}
          operatingLoad={unit.operatingLoad}
          stateLabel={unit.stateLabel}
          badgeCount={unit.badgeCount}
        />
      </div>

      {/* Bottom Metadata */}
      <div className="text-center">
        <p className="truncate text-xs font-medium text-[#F4F7FA]">{unit.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-[#B9C4CE]">
          {unit.status === 'offline'
            ? unit.subtitle
            : `${unit.temperature.toFixed(1)}°C · ${unit.pressure.toFixed(1)} bar`}
        </p>
        <p className="mt-1 text-[10px] text-[#7E8C98]">
          Updated {formatShortDate(unit.lastUpdated)}
        </p>
      </div>
    </motion.div>
  )
}
