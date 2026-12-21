import { motion } from 'framer-motion'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Droplets,
  Gauge,
  Minus,
  Thermometer,
  Waves,
  Zap,
} from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { SensorReading, SensorType } from '@/types/scada'
import { cn } from '@/utils/cn'

const SENSOR_ICONS: Record<SensorType, typeof Thermometer> = {
  temperature: Thermometer,
  pressure: Gauge,
  flow: Waves,
  humidity: Droplets,
  voltage: Zap,
  current: Activity,
  water_level: Droplets,
}

export function SensorCard({ sensor, index = 0 }: { sensor: SensorReading; index?: number }) {
  const Icon = SENSOR_ICONS[sensor.type]
  const percent = Math.min(
    100,
    Math.max(0, ((sensor.value - sensor.minRange) / (sensor.maxRange - sensor.minRange)) * 100)
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="glass-card flex flex-col justify-between rounded-2xl p-4 transition-all hover:border-white/20"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#20D6C5]">
            <Icon className="h-4 w-4" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#F4F7FA]">{sensor.name}</p>
            <p className="text-[11px] text-[#7E8C98]">
              {sensor.id} · {sensor.equipmentId}
            </p>
          </div>
        </div>

        <StatusBadge status={sensor.status} pulse={sensor.status === 'critical'} />
      </div>

      <div className="my-4 flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-bold text-[#F4F7FA]">
            {sensor.value.toFixed(1)}
          </span>
          <span className="text-xs font-medium text-[#7E8C98]">{sensor.unit}</span>
        </div>

        <div
          className={cn(
            'flex items-center gap-1 text-xs font-medium',
            sensor.trend === 'up' && 'text-[#FFAD32]',
            sensor.trend === 'down' && 'text-[#20D6C5]',
            sensor.trend === 'stable' && 'text-[#36D17C]'
          )}
        >
          {sensor.trend === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
          {sensor.trend === 'down' && <ArrowDownRight className="h-3.5 w-3.5" />}
          {sensor.trend === 'stable' && <Minus className="h-3.5 w-3.5" />}
          <span>{sensor.delta}</span>
        </div>
      </div>

      {/* Operating Range Bar */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[10px] text-[#7E8C98]">
          <span>
            Normal: {sensor.normalMin}–{sensor.normalMax} {sensor.unit}
          </span>
          <span>{sensor.updatedAt}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              sensor.status === 'critical'
                ? 'bg-[#FF653F]'
                : sensor.status === 'warning'
                  ? 'bg-[#FFAD32]'
                  : 'bg-[#20D6C5]'
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </motion.div>
  )
}
