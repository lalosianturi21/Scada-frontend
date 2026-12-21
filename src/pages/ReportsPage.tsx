import { motion } from 'framer-motion'
import { Database, Download } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { MILL_STATIONS } from '@/data/millStations'
import { useScadaStore } from '@/store/useScadaStore'

export function ReportsPage() {
  const equipment = useScadaStore((s) => s.equipment)
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'
  const [searchParams] = useSearchParams()
  const stationId = searchParams.get('station')
  const activeStation = MILL_STATIONS.find((s) => s.id === stationId)

  const chartData = equipment.map((e) => ({
    name: e.id,
    load: e.operatingLoad,
    temp: e.temperature,
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-5"
    >
      <div className="glass-panel rounded-[26px] p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#20D6C5]" />
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#F4F7FA]">
                {activeStation ? `${activeStation.label} — Report` : 'Operational Reports & Historian'}
              </h1>
              <p className="text-xs text-[#7E8C98]">
                Unit load distribution and thermal compliance summary
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const blob = new Blob([JSON.stringify(equipment, null, 2)], {
                type: 'application/json',
              })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'scada-telemetry-report.json'
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-[#F4F7FA] hover:border-[#20D6C5]/40"
          >
            <Download className="h-3.5 w-3.5 text-[#20D6C5]" />
            Export JSON Snapshot
          </button>
        </div>

        <div className="mt-6 h-72 w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255,255,255,0.06)'}
              />
              <XAxis dataKey="name" stroke={isLight ? '#64748B' : '#7E8C98'} fontSize={11} />
              <YAxis stroke={isLight ? '#64748B' : '#7E8C98'} fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(11, 17, 24, 0.92)',
                  border: isLight
                    ? '1px solid rgba(15, 23, 42, 0.12)'
                    : '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: isLight ? '#0F172A' : '#F4F7FA',
                }}
              />
              <Bar dataKey="load" name="Operating Load (%)" fill="#20D6C5" radius={[6, 6, 0, 0]} />
              <Bar dataKey="temp" name="Temperature (°C)" fill="#36A9B5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}
