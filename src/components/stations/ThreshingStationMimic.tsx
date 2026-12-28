import { motion } from 'framer-motion'
import { ThreshingOverview3D } from '@/components/stations/threshing3d/ThreshingOverview3D'
import { useScadaStore } from '@/store/useScadaStore'

export function ThreshingStationMimic() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-panel rounded-[26px] p-4 md:p-6"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#20D6C5]">
            Palm Oil Mill · P&amp;ID Live Mimic
          </p>
          <h2 className="font-display text-xl font-semibold text-[#F4F7FA]">
            Threshing Station — Rotary Drum &amp; Bunch Stripping
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#7E8C98]">
          <span className="hidden sm:inline">(Click drum or conveyor tags to toggle)</span>
        </div>
      </div>

      <ThreshingOverview3D isLight={isLight} />
    </motion.div>
  )
}
