import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import { TelemetryCharts } from '@/components/charts/TelemetryCharts'
import { SensorCard } from '@/components/sensors/SensorCard'
import { BoilerHouseMimic } from '@/components/stations/BoilerHouseMimic'
import { EfbStationMimic } from '@/components/stations/EfbStationMimic'
import { PressStationMimic } from '@/components/stations/PressStationMimic'
import { SterilizerStationMimic } from '@/components/stations/SterilizerStationMimic'
import { ThreshingStationMimic } from '@/components/stations/ThreshingStationMimic'
import { useScadaStore } from '@/store/useScadaStore'

export function MonitoringPage() {
  const sensors = useScadaStore((s) => s.sensors)
  const [searchParams] = useSearchParams()
  const stationId = searchParams.get('station')
  const tabParam = searchParams.get('tab') ?? 'overview'

  const isSterilizer = stationId === 'sterilizer-station'
  const isThreshing = stationId === 'threshing-station'
  const isEfb = stationId === 'efb-plant'
  const isPress = stationId === 'press-station'
  const isBoiler = stationId === 'boiler-house'
  const showTelemetryBelow =
    (!isSterilizer && !isThreshing && !isEfb && !isPress && !isBoiler) ||
    (isSterilizer && tabParam === 'trend')

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-5"
    >
      {isSterilizer && <SterilizerStationMimic />}
      {isThreshing && <ThreshingStationMimic />}
      {isEfb && <EfbStationMimic />}
      {isPress && <PressStationMimic />}
      {isBoiler && <BoilerHouseMimic />}

      {showTelemetryBelow && (
        <>
          <div className="glass-panel rounded-[26px] p-5 md:p-6">
            <TelemetryCharts />
          </div>

          <div className="glass-panel rounded-[26px] p-5 md:p-6">
            <h3 className="mb-4 font-display text-base font-semibold text-[#F4F7FA]">
              Live Field Sensors
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sensors.map((sensor, idx) => (
                <SensorCard key={sensor.id} sensor={sensor} index={idx} />
              ))}
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}
