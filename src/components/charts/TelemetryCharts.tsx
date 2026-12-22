import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useScadaStore } from '@/store/useScadaStore'
import type { TimeRange } from '@/types/scada'
import { cn } from '@/utils/cn'

const TIME_RANGES: TimeRange[] = ['15m', '1h', '6h', '24h', '7d']

export function TelemetryCharts({ compact = false }: { compact?: boolean }) {
  const telemetry = useScadaStore((s) => s.telemetry)
  const timeRange = useScadaStore((s) => s.timeRange)
  const setTimeRange = useScadaStore((s) => s.setTimeRange)
  const theme = useScadaStore((s) => s.theme)

  const isLight = theme === 'light'
  const gridStroke = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255,255,255,0.06)'
  const axisStroke = isLight ? '#64748B' : '#7E8C98'
  const tooltipStyle = {
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(11, 17, 24, 0.92)',
    border: isLight ? '1px solid rgba(15, 23, 42, 0.12)' : '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '12px',
    fontSize: '12px',
    color: isLight ? '#0F172A' : '#F4F7FA',
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-[#F4F7FA]">
            Real-Time Process Telemetry
          </h3>
          <p className="text-xs text-[#7E8C98]">
            Live industrial loop streams (Simulated OPC UA / MQTT)
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
          {TIME_RANGES.map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              className={cn(
                'rounded-full px-3 py-1 text-[11px] font-medium transition-colors',
                timeRange === range
                  ? 'bg-[#20D6C5] text-[#0B1118]'
                  : 'text-[#89949E] hover:text-[#F4F7FA]'
              )}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className={cn('grid gap-4', compact ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 lg:grid-cols-2')}>
        {/* Temperature Monitoring Chart */}
        <div className="glass-card rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F4F7FA]">
              Core Temperature (°C)
            </span>
            <span className="text-[11px] font-medium text-[#20D6C5]">
              {telemetry[telemetry.length - 1]?.temperature.toFixed(1)}°C
            </span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetry} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D6C5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#20D6C5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="temperature"
                  stroke="#20D6C5"
                  strokeWidth={2}
                  fill="url(#tempArea)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pressure Trend Chart */}
        <div className="glass-card rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F4F7FA]">
              Manifold Pressure Trend (bar)
            </span>
            <span className="text-[11px] font-medium text-[#FFAD32]">
              {telemetry[telemetry.length - 1]?.pressure.toFixed(1)} bar
            </span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetry} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
                <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="pressure"
                  stroke="#36A9B5"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: '#20D6C5' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {!compact && (
          <>
            {/* Process Flow Chart */}
            <div className="glass-card rounded-2xl p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F4F7FA]">
                  Process Flow Rate (L/min)
                </span>
                <span className="text-[11px] font-medium text-[#20D6C5]">
                  {telemetry[telemetry.length - 1]?.flowRate} L/m
                </span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={telemetry} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
                    <YAxis width={34} stroke={axisStroke} fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="flowRate" fill="#20D6C5" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Equipment Performance Chart */}
            <div className="glass-card rounded-2xl p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F4F7FA]">
                  Equipment Efficiency (%)
                </span>
                <span className="text-[11px] font-medium text-[#36D17C]">
                  {telemetry[telemetry.length - 1]?.performance}%
                </span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={telemetry} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="perfArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#36D17C" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#36D17C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="time" stroke={axisStroke} fontSize={11} tickLine={false} />
                    <YAxis width={34} domain={[60, 100]} stroke={axisStroke} fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="performance"
                      stroke="#36D17C"
                      strokeWidth={2}
                      fill="url(#perfArea)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
