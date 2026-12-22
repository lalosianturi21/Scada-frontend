import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

const BOILER_TREND_DATA = [
  { time: '12:10', drumPress: 21.6, steamPress: 19.7, furnaceTemp: 1105, steamFlow: 24.4, waterLevel: 50.8, feedFlow: 25.0, efficiency: 96.8 },
  { time: '12:20', drumPress: 21.7, steamPress: 19.8, furnaceTemp: 1114, steamFlow: 24.9, waterLevel: 51.1, feedFlow: 25.4, efficiency: 97.2 },
  { time: '12:30', drumPress: 21.8, steamPress: 19.9, furnaceTemp: 1120, steamFlow: 25.2, waterLevel: 51.4, feedFlow: 25.8, efficiency: 97.5 },
  { time: '12:40', drumPress: 22.0, steamPress: 20.1, furnaceTemp: 1142, steamFlow: 26.1, waterLevel: 52.1, feedFlow: 26.4, efficiency: 98.0 },
  { time: '12:50', drumPress: 22.3, steamPress: 20.4, furnaceTemp: 1168, steamFlow: 27.0, waterLevel: 53.0, feedFlow: 27.2, efficiency: 98.3 },
  { time: '13:00', drumPress: 22.4, steamPress: 20.5, furnaceTemp: 1185, steamFlow: 27.8, waterLevel: 53.6, feedFlow: 27.5, efficiency: 98.6 },
  { time: '13:10', drumPress: 22.2, steamPress: 20.3, furnaceTemp: 1179, steamFlow: 27.5, waterLevel: 53.1, feedFlow: 27.1, efficiency: 98.5 },
  { time: '13:20', drumPress: 22.1, steamPress: 20.29, furnaceTemp: 1174, steamFlow: 27.4, waterLevel: 52.7, feedFlow: 24.6, efficiency: 98.4 },
]

const RANGES = ['15m', '1h', '6h', '24h'] as const

export function BoilerTrendCharts() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'
  const [range, setRange] = useState<(typeof RANGES)[number]>('1h')

  const gridStroke = isLight ? 'rgba(15, 23, 42, 0.07)' : 'rgba(255,255,255,0.05)'
  const axisStroke = isLight ? '#64748B' : '#7E8C98'
  const tooltipStyle = {
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(11, 17, 24, 0.94)',
    border: isLight ? '1px solid rgba(15, 23, 42, 0.12)' : '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '14px',
    fontSize: '12px',
    color: isLight ? '#0F172A' : '#F4F7FA',
    boxShadow: '0 12px 28px -8px rgba(0, 0, 0, 0.35)',
  }

  const cardClass = cn(
    'glass-card rounded-[22px] p-4 xl:p-5',
    isLight && 'bg-white/90'
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={cn('text-xs', isLight ? 'text-slate-600' : 'text-[#B9C4CE]')}>
          Boiler Steam Pressure, Furnace Combustion, Drum Level &amp; Efficiency Historian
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
                  ? 'bg-[#F4F7FA] text-[#0B1118]'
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

      {/* Balanced 2x2 Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Chart 1: Steam Drum & Header Pressure */}
        <div className={cardClass}>
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3
                className={cn(
                  'font-display text-sm font-semibold',
                  isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                )}
              >
                Steam Drum &amp; Main Header Pressure
              </h3>
              <p className="text-[11px] text-[#7E8C98]">Target Setpoint: 22.0 Bar</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#20D6C5]/30 bg-[#20D6C5]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#20D6C5]">
              22.1 Bar
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={BOILER_TREND_DATA} margin={{ top: 6, right: 6, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="drumGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D6C5" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#20D6C5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="steamGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#36D17C" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#36D17C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis width={38} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[18.5, 23.5]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <ReferenceLine y={22.0} stroke="#20D6C5" strokeDasharray="4 4" strokeOpacity={0.5} />
                <Area
                  type="monotone"
                  dataKey="drumPress"
                  name="Steam Drum (Bar)"
                  stroke="#20D6C5"
                  strokeWidth={2.4}
                  fill="url(#drumGrad)"
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="steamPress"
                  name="Main Steam (Bar)"
                  stroke="#36D17C"
                  strokeWidth={2.2}
                  fill="url(#steamGrad)"
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Furnace Temperature Profile */}
        <div className={cardClass}>
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3
                className={cn(
                  'font-display text-sm font-semibold',
                  isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                )}
              >
                Furnace Combustion Temperature
              </h3>
              <p className="text-[11px] text-[#7E8C98]">Safe Upper Limit: 1,220 °C</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#FF653F]/30 bg-[#FF653F]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FF653F]">
              1,174.3 °C
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={BOILER_TREND_DATA} margin={{ top: 6, right: 6, left: -6, bottom: 0 }}>
                <defs>
                  <linearGradient id="boilerFurnaceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF653F" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#FF653F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis width={42} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[1050, 1240]} />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine y={1220} stroke="#FF653F" strokeDasharray="4 4" strokeOpacity={0.5} />
                <Area
                  type="monotone"
                  dataKey="furnaceTemp"
                  name="Furnace Temp (°C)"
                  stroke="#FF653F"
                  strokeWidth={2.5}
                  fill="url(#boilerFurnaceGrad)"
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Drum Water Level vs Steam & Feedwater Flow */}
        <div className={cardClass}>
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3
                className={cn(
                  'font-display text-sm font-semibold',
                  isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                )}
              >
                Drum Level (%) &amp; Flow Balance
              </h3>
              <p className="text-[11px] text-[#7E8C98]">Level Setpoint: 50.0%</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#36D17C]/30 bg-[#36D17C]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#36D17C]">
              52.7%
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={BOILER_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="waterLvlGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D6C5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#20D6C5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[20, 60]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <ReferenceLine y={50} stroke="#36D17C" strokeDasharray="4 4" strokeOpacity={0.5} />
                <Area
                  type="monotone"
                  dataKey="waterLevel"
                  name="Water Level (%)"
                  stroke="#20D6C5"
                  strokeWidth={2.4}
                  fill="url(#waterLvlGrad)"
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="steamFlow"
                  name="Steam Flow (T/H)"
                  stroke="#FFAD32"
                  strokeWidth={2}
                  fill="transparent"
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="feedFlow"
                  name="Feedwater (T/H)"
                  stroke="#36D17C"
                  strokeWidth={2}
                  fill="transparent"
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Combustion Efficiency (%) */}
        <div className={cardClass}>
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3
                className={cn(
                  'font-display text-sm font-semibold',
                  isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                )}
              >
                Boiler Combustion Efficiency (%)
              </h3>
              <p className="text-[11px] text-[#7E8C98]">Thermal Transfer &amp; Draft Stability</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#36D17C]/30 bg-[#36D17C]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#36D17C]">
              98.4%
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BOILER_TREND_DATA} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="effBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#20D6C5" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#36A9B5" stopOpacity={0.45} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} axisLine={false} domain={[94, 100]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="efficiency"
                  name="Efficiency (%)"
                  fill="url(#effBarGrad)"
                  radius={[8, 8, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
