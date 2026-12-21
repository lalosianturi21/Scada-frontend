import { motion } from 'framer-motion'
import { SensorCard } from '@/components/sensors/SensorCard'
import { useScadaStore } from '@/store/useScadaStore'

export function SensorsPage() {
  const sensors = useScadaStore((s) => s.sensors)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-panel rounded-[26px] p-5 md:p-6"
    >
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-[#F4F7FA]">
          Sensor Telemetry Matrix
        </h1>
        <p className="text-xs text-[#7E8C98]">
          Temperature, pressure, flow rate, humidity, voltage, current, and reservoir levels
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sensors.map((sensor, idx) => (
          <SensorCard key={sensor.id} sensor={sensor} index={idx} />
        ))}
      </div>
    </motion.div>
  )
}
