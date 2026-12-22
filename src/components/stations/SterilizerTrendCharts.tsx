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

const STERILIZER_TREND_DATA = [
  { time: '10:00', st1P: 0.45, st2P: 2.85, st3P: 0.12, st4P: 1.95, st1T: 92, st2T: 132, st3T: 78, st4T: 121, bpvP: 3.04 },
  { time: '10:10', st1P: 1.25, st2P: 2.95, st3P: 0.08, st4P: 2.65, st1T: 108, st2T: 136, st3T: 76, st4T: 129, bpvP: 3.08 },
  { time: '10:20', st1P: 2.40, st2P: 1.80, st3P: 0.05, st4P: 2.92, st1T: 124, st2T: 118, st3T: 75, st4T: 134, bpvP: 3.02 },
  { time: '10:30', st1P: 2.90, st2P: 0.65, st3P: 0.04, st4P: 2.10, st1T: 135, st2T: 102, st3T: 76, st4T: 122, bpvP: 3.05 },
  { time: '10:40', st1P: 1.65, st2P: 2.20, st3P: 0.03, st4P: 1.40, st1T: 116, st2T: 123, st3T: 76, st4T: 115, bpvP: 3.07 },
  { time: '10:50', st1P: 0.85, st2P: 2.75, st3P: 0.03, st4P: 1.15, st1T: 101, st2T: 130, st3T: 76, st4T: 112, bpvP: 3.06 },
  { time: '11:00', st1P: 0.52, st2P: 2.45, st3P: 0.03, st4P: 1.05, st1T: 95.3, st2T: 127.4, st3T: 76.2, st4T: 110.8, bpvP: 3.06 },
]

const RANGES = ['15m', '1h', '6h', '24h'] as const

export function SterilizerTrendCharts() {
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
      {/* Range Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={cn('text-xs', isLight ? 'text-slate-600' : 'text-[#B9C4CE]')}>
          3-Peak Sterilization Cycle Pressure &amp; Temperature Curves (ST1 – ST4 &amp; BPV)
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
                'rounded-full px-3 py-1 text-[11px] font-semibold transition-colors',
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

      {/* 2-Column Primary Sterilizer Trend Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Pressure Trend (ST1 - ST4) */}
        <div
          className={cn(
            'rounded-2xl border p-4',
            isLight
              ? 'border-slate-200/90 bg-white/90 shadow-sm'
              : 'border-white/10 bg-[#0E1722]/75'
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <span
              className={cn(
                'font-display text-xs font-semibold',
                isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
              )}
            >
              Sterilizer Vessel Pressure Trend (Bar)
            </span>
            <span className="text-[11px] font-medium text-[#20D6C5]">ST1 – ST4</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={STERILIZER_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} domain={[0, 3.5]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="st1P"
                  name="ST1 (Bar)"
                  stroke="#20D6C5"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="st2P"
                  name="ST2 (Bar)"
                  stroke="#36D17C"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="st3P"
                  name="ST3 (Bar)"
                  stroke="#FF653F"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="st4P"
                  name="ST4 (Bar)"
                  stroke="#FFAD32"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Temperature Trend (ST1 - ST4) */}
        <div
          className={cn(
            'rounded-2xl border p-4',
            isLight
              ? 'border-slate-200/90 bg-white/90 shadow-sm'
              : 'border-white/10 bg-[#0E1722]/75'
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <span
              className={cn(
                'font-display text-xs font-semibold',
                isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
              )}
            >
              Sterilizer Vessel Temperature Trend (°C)
            </span>
            <span className="text-[11px] font-medium text-[#FFAD32]">Target 135°C</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={STERILIZER_TREND_DATA} margin={{ top: 6, right: 6, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} />
                <YAxis width={36} stroke={axisStroke} fontSize={10} tickLine={false} domain={[60, 150]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="st1T"
                  name="ST1 (°C)"
                  stroke="#20D6C5"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="st2T"
                  name="ST2 (°C)"
                  stroke="#36D17C"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="st3T"
                  name="ST3 (°C)"
                  stroke="#FF653F"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="st4T"
                  name="ST4 (°C)"
                  stroke="#FFAD32"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* BPV Header Pressure Stability */}
      <div
        className={cn(
          'rounded-2xl border p-4',
          isLight
            ? 'border-slate-200/90 bg-white/90 shadow-sm'
            : 'border-white/10 bg-[#0E1722]/75'
        )}
      >
        <div className="mb-3 flex items-center justify-between">
          <span
            className={cn(
              'font-display text-xs font-semibold',
              isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
            )}
          >
            Back Pressure Vessel (BPV) Header Stability (Bar)
          </span>
          <span className="text-[11px] font-medium text-[#36D17C]">3.06 Bar Nominal</span>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={STERILIZER_TREND_DATA} margin={{ top: 6, right: 6, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="bpvArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#20D6C5" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#20D6C5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} />
              <YAxis width={36} stroke={axisStroke} fontSize={10} tickLine={false} domain={[2.8, 3.2]} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="bpvP"
                name="BPV Pressure (Bar)"
                stroke="#20D6C5"
                strokeWidth={2}
                fill="url(#bpvArea)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
