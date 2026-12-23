import { useState } from 'react'
import { Flame, Gauge, Wind } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

const FURNACE_TREND = [
  { time: '12:30', temp: 1120, brightness: 3640, draft: -5.1 },
  { time: '12:40', temp: 1142, brightness: 3710, draft: -5.2 },
  { time: '12:50', temp: 1168, brightness: 3820, draft: -5.4 },
  { time: '13:00', temp: 1185, brightness: 3895, draft: -5.3 },
  { time: '13:10', temp: 1179, brightness: 3870, draft: -5.3 },
  { time: '13:20', temp: 1174, brightness: 3860, draft: -5.31 },
]

export function FurnaceStationPanel() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  const [feeder1Hz, setFeeder1Hz] = useState('40.5')
  const [feeder2Hz, setFeeder2Hz] = useState('43.2')
  const [fdFanRun, setFdFanRun] = useState(true)
  const [ffFanRun, setFfFanRun] = useState(true)
  const [sdFanRun, setSdFanRun] = useState(true)
  const [idfFanRun, setIdfFanRun] = useState(true)

  const gridStroke = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255,255,255,0.06)'
  const axisStroke = isLight ? '#64748B' : '#89949E'
  const tooltipStyle = {
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(14, 23, 34, 0.95)',
    border: isLight ? '1px solid rgba(15, 23, 42, 0.12)' : '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '12px',
    fontSize: '12px',
    color: isLight ? '#0F172A' : '#F4F7FA',
  }

  const cardClass = cn(
    'relative overflow-hidden rounded-xl border p-4 backdrop-blur-md transition-all xl:rounded-2xl',
    isLight
      ? 'border-slate-200/90 bg-white/90 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)]'
      : 'border-white/12 bg-[#0E1722]/85 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.6)]'
  )

  const kpis = [
    { label: 'FURNACE TEMP', value: '1,174.3 °C', sub: 'Target 1,100–1,250 °C', bar: 'bg-[#FF653F]/80', tone: isLight ? 'text-[#E11D48]' : 'text-[#FF653F]' },
    { label: 'FLAME BRIGHTNESS', value: '3,860.6 lm', sub: 'Optical Sensor Active', bar: 'bg-[#FFAD32]/80', tone: isLight ? 'text-[#D97706]' : 'text-[#FFAD32]' },
    { label: 'FURNACE DRAFT', value: '-5.31 mmH₂O', sub: 'Balanced Negative Draft', bar: 'bg-[#20D6C5]/70', tone: isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]' },
    { label: 'COMBUSTION EFF', value: '98.4 %', sub: 'Optimal Air-Fuel Ratio', bar: 'bg-[#36D17C]/80', tone: isLight ? 'text-[#16A34A]' : 'text-[#36D17C]' },
  ]

  const fans = [
    { name: 'FD FAN (Forced Draft)', amp: '11.6 A', hz: '44.5 Hz', running: fdFanRun, toggle: () => setFdFanRun((v) => !v) },
    { name: 'FF FAN (Fuel Feeding)', amp: '6.6 A', hz: '34.3 Hz', running: ffFanRun, toggle: () => setFfFanRun((v) => !v) },
    { name: 'SD FAN (Secondary Draft)', amp: '8.9 A', hz: '40.6 Hz', running: sdFanRun, toggle: () => setSdFanRun((v) => !v) },
    { name: 'IDF FAN (Induced Draft)', amp: '110.6 A', hz: '45.8 Hz', running: idfFanRun, toggle: () => setIdfFanRun((v) => !v) },
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* Top 4 Furnace KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={cardClass}>
            <span className={cn('absolute inset-x-3 top-0 h-[1.5px] rounded-full', kpi.bar)} />
            <p className={cn('text-[10px] font-semibold uppercase tracking-wider', isLight ? 'text-slate-500' : 'text-[#89949E]')}>
              {kpi.label}
            </p>
            <p className={cn('mt-1 font-display text-xl font-bold tabular-nums', kpi.tone)}>
              {kpi.value}
            </p>
            <p className="mt-0.5 text-[10px] text-[#7E8C98]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Main 2-Column Furnace Controls + Live Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Fuel Feeder & Draft Fans Control */}
        <div className={cardClass}>
          <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/60" />
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-[#20D6C5]" />
              <h3 className={cn('font-display text-sm font-semibold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                Fuel Feeders &amp; Air Draft Fans
              </h3>
            </div>
            <span className="text-[10px] font-semibold text-[#36D17C]">AUTO BALANCED</span>
          </div>

          {/* Fuel Feeders */}
          <div className="mb-3 grid grid-cols-2 gap-2.5">
            {[
              { label: 'FUEL FEEDER NO. 1', value: feeder1Hz, onChange: setFeeder1Hz },
              { label: 'FUEL FEEDER NO. 2', value: feeder2Hz, onChange: setFeeder2Hz },
            ].map((f) => (
              <div
                key={f.label}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-3 py-2',
                  isLight ? 'border-slate-200 bg-slate-50/80' : 'border-white/[0.08] bg-white/[0.03]'
                )}
              >
                <span className={cn('text-[10px] font-semibold', isLight ? 'text-slate-800' : 'text-[#E2E8F0]')}>
                  {f.label}
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={f.value}
                    onChange={(e) => f.onChange(e.target.value)}
                    className={cn(
                      'w-12 rounded-md border px-1.5 py-0.5 text-center font-mono text-xs font-bold focus:border-[#20D6C5] focus:outline-none',
                      isLight
                        ? 'border-slate-200 bg-white text-[#0284C7]'
                        : 'border-white/12 bg-[#0B1118]/70 text-[#20D6C5]'
                    )}
                  />
                  <span className="text-[10px] text-[#7E8C98]">Hz</span>
                </div>
              </div>
            ))}
          </div>

          {/* Draft Fans List */}
          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {fans.map((fan) => (
              <div key={fan.name} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <p className={cn('font-semibold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                    {fan.name}
                  </p>
                  <p className="text-[10px] text-[#7E8C98]">
                    {fan.running ? `${fan.amp} · ${fan.hz}` : '0.0 A · 0.0 Hz'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fan.toggle}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold transition-colors',
                    isLight
                      ? 'border-slate-200 bg-slate-100/80'
                      : 'border-white/10 bg-white/[0.04]',
                    fan.running ? 'text-[#36D17C]' : 'text-[#FF653F]'
                  )}
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      fan.running ? 'bg-[#36D17C]' : 'bg-[#FF653F]'
                    )}
                  />
                  {fan.running ? 'RUN' : 'STOP'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Furnace Thermal & Flame Trend */}
        <div className={cardClass}>
          <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#FF653F]/80" />
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#FF653F]" />
              <h3 className={cn('font-display text-sm font-semibold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                Furnace Temperature Profile (°C)
              </h3>
            </div>
            <span className="flex items-center gap-1 text-[11px] font-medium text-[#FF653F]">
              <Gauge className="h-3.5 w-3.5" /> 1,174.3 °C
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={FURNACE_TREND} margin={{ top: 6, right: 6, left: -6, bottom: 0 }}>
                <defs>
                  <linearGradient id="furnaceTempArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF653F" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#FF653F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={10} tickLine={false} />
                <YAxis width={42} domain={[1050, 1250]} stroke={axisStroke} fontSize={10} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="temp"
                  name="Furnace Temp (°C)"
                  stroke="#FF653F"
                  strokeWidth={2}
                  fill="url(#furnaceTempArea)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
