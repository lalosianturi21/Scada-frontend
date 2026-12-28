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

const EFB_TREND_DATA = [
  { time: '10:00', p1A: 41.2, p2A: 43.0, p3A: 0.0, p4A: 40.5, hydBar: 66, tph: 42.1 },
  { time: '10:10', p1A: 42.8, p2A: 44.1, p3A: 0.0, p4A: 41.2, hydBar: 68, tph: 43.4 },
  { time: '10:20', p1A: 43.5, p2A: 44.8, p3A: 38.4, p4A: 42.0, hydBar: 71, tph: 54.8 },
  { time: '10:30', p1A: 42.1, p2A: 43.6, p3A: 39.2, p4A: 41.5, hydBar: 70, tph: 55.2 },
  { time: '10:40', p1A: 41.9, p2A: 43.9, p3A: 0.0, p4A: 41.9, hydBar: 67, tph: 43.0 },
  { time: '10:50', p1A: 42.4, p2A: 44.2, p3A: 0.0, p4A: 41.6, hydBar: 68, tph: 43.6 },
  { time: '11:00', p1A: 42.6, p2A: 44.1, p3A: 0.0, p4A: 41.8, hydBar: 68, tph: 43.8 },
]

const RANGES = ['15m', '1h', '6h', '24h'] as const

export function EfbTrendCharts() {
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
          EFB Screw Press Motor Load, Hydraulic Pressure &amp; Throughput Trends (Press 01 – 04)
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
              EFB Press Motor Load (Amp)
            </h3>
            <span className="text-[11px] font-semibold text-[#20D6C5]">Window: {range}</span>
          </div>
          <div className="h-[270px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={EFB_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis width={36} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[0, 60]} unit=" A" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="p1A" name="Press 01" stroke="#36D17C" strokeWidth={2.2} dot={false} />
                <Line type="monotone" dataKey="p2A" name="Press 02" stroke="#20D6C5" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p3A" name="Press 03" stroke="#FF653F" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p4A" name="Press 04" stroke="#FFAD32" strokeWidth={2} dot={false} />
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
              Hydraulic Pressure (Bar) &amp; Throughput (TPH)
            </h3>
            <span className="text-[11px] font-semibold text-[#FFAD32]">Target: 65–72 Bar</span>
          </div>
          <div className="h-[270px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={EFB_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="efbHydGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D6C5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#20D6C5" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="efbTphGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFAD32" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FFAD32" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[0, 85]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="hydBar" name="Hydraulic (Bar)" stroke="#20D6C5" fill="url(#efbHydGrad)" strokeWidth={2.2} />
                <Area type="monotone" dataKey="tph" name="Throughput (TPH)" stroke="#FFAD32" fill="url(#efbTphGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
