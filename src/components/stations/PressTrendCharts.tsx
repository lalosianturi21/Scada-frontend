import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

const PRESS_TREND_DATA = [
  { time: '10:00', d1T: 93.4, d2T: 94.6, d3T: 58.1, d4T: 92.8, hydBar: 47, dilM3h: 4.7 },
  { time: '10:10', d1T: 94.0, d2T: 95.0, d3T: 58.3, d4T: 93.4, hydBar: 48, dilM3h: 4.8 },
  { time: '10:20', d1T: 94.5, d2T: 95.3, d3T: 91.2, d4T: 93.9, hydBar: 50, dilM3h: 5.1 },
  { time: '10:30', d1T: 94.3, d2T: 95.1, d3T: 92.0, d4T: 93.7, hydBar: 49, dilM3h: 5.0 },
  { time: '10:40', d1T: 93.9, d2T: 94.8, d3T: 61.5, d4T: 93.5, hydBar: 48, dilM3h: 4.8 },
  { time: '10:50', d1T: 94.1, d2T: 95.0, d3T: 59.0, d4T: 93.6, hydBar: 48, dilM3h: 4.8 },
  { time: '11:00', d1T: 94.2, d2T: 95.1, d3T: 58.4, d4T: 93.8, hydBar: 48, dilM3h: 4.8 },
]

const RANGES = ['15m', '1h', '6h', '24h'] as const

export function PressTrendCharts() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'
  const [range, setRange] = useState<(typeof RANGES)[number]>('1h')

  const gridStroke = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255,255,255,0.06)'
  const axisStroke = isLight ? '#64748B' : '#89949E'
  const tooltipStyle = {
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(14, 23, 34, 0.95)',
    border: isLight ? '1px solid rgba(15, 23, 42, 0.12)' : '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '12px',
    fontSize: '12px',
    color: isLight ? '#0F172A' : '#F4F7FA',
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={cn('text-xs', isLight ? 'text-slate-600' : 'text-[#B9C4CE]')}>
          Digester Temperature, Hydraulic Cone Pressure &amp; Dilution Water Flow (Press 01 – 04)
        </p>

        <div
          className={cn(
            'flex items-center gap-1 rounded-full border p-1',
            isLight ? 'border-slate-200 bg-white/80' : 'border-white/10 bg-white/[0.04]'
          )}
        >
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                'rounded-full px-3 py-1 text-[11px] font-semibold transition-all',
                range === r
                  ? 'bg-[#20D6C5] text-[#0B1118]'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-[#89949E] hover:text-[#F4F7FA]'
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div
          className={cn(
            'rounded-2xl border p-4',
            isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className={cn('font-display text-sm font-semibold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
              Digester Mash Temperature (°C)
            </h3>
            <span className="text-[11px] font-semibold text-[#20D6C5]">Window: {range}</span>
          </div>
          <div className="h-[270px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={PRESS_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis width={38} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[40, 105]} unit="°" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="d1T" name="Digester 01" stroke="#36D17C" strokeWidth={2.2} dot={false} />
                <Line type="monotone" dataKey="d2T" name="Digester 02" stroke="#20D6C5" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="d3T" name="Digester 03" stroke="#FF653F" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="d4T" name="Digester 04" stroke="#FFAD32" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className={cn(
            'rounded-2xl border p-4',
            isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className={cn('font-display text-sm font-semibold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
              Hydraulic Cone Pressure (Bar) &amp; Dilution Flow
            </h3>
            <span className="text-[11px] font-semibold text-[#FFAD32]">Target: 45–52 Bar</span>
          </div>
          <div className="h-[270px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PRESS_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="pressHydGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D6C5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#20D6C5" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="pressDilGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[0, 60]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="hydBar" name="Hydraulic (Bar)" stroke="#20D6C5" fill="url(#pressHydGrad)" strokeWidth={2.2} />
                <Area type="monotone" dataKey="dilM3h" name="Dilution (m³/h)" stroke="#38BDF8" fill="url(#pressDilGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
