import { useState } from 'react'
import { motion } from 'framer-motion'
import { SlidersHorizontal, Wrench } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { EfbLine3D } from '@/components/stations/efb3d/EfbLine3D'
import { EfbOverview3D } from '@/components/stations/efb3d/EfbOverview3D'
import { DEMO_EFB_PRESS_UNITS, type EfbPressUnitData } from '@/components/stations/efb3d/types'
import { EfbTrendCharts } from '@/components/stations/EfbTrendCharts'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

export function EfbStationMimic() {
  const [units, setUnits] = useState<EfbPressUnitData[]>(DEMO_EFB_PRESS_UNITS)
  const [hydTargetBar, setHydTargetBar] = useState('68')
  const [conePressurePct, setConePressurePct] = useState(74)
  const [autoMode, setAutoMode] = useState(true)

  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') ?? 'overview'
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  const isTrendTab = activeTab === 'trend'
  const lineMatch = /^line-(\d)$/.exec(activeTab)
  const activeLineNumber = lineMatch ? Number(lineMatch[1]) : null
  const activeUnit =
    activeLineNumber !== null ? units.find((u) => u.id === activeLineNumber) ?? units[0] : null

  const togglePressRun = (id: number) => {
    setUnits((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u
        const nextRun = u.status !== 'running'
        return {
          ...u,
          status: nextRun ? 'running' : 'idle',
          statusLabel: nextRun ? 'RUN' : 'STOP',
          motorLoadA: nextRun ? 42.6 : 0.0,
          hydraulicBar: nextRun ? Number(hydTargetBar) || 68 : 0,
          throughputTph: nextRun ? 14.5 : 0.0,
        }
      })
    )
  }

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
            {isTrendTab
              ? 'EFB Plant — Press Load & Hydraulic Analytics'
              : activeUnit
                ? `EFB Press Line ${activeUnit.id} — Process Control`
                : 'EFB Plant — Empty Fruit Bunch Pressing & Oil Recovery'}
          </h2>
        </div>
        {!isTrendTab && (
          <div className="flex items-center gap-3 text-[11px] text-[#7E8C98]">
            <span className="hidden sm:inline">(Click any press or conveyor tag to toggle)</span>
          </div>
        )}
      </div>

      {isTrendTab ? (
        <EfbTrendCharts />
      ) : activeUnit ? (
        <div
          className={cn(
            'rounded-2xl border p-1.5 transition-colors',
            isLight
              ? 'border-slate-200/80 bg-slate-100/75'
              : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <EfbLine3D
            unit={activeUnit}
            isLight={isLight}
            onToggleRun={() => togglePressRun(activeUnit.id)}
            rightOverlay={
              <>
                {/* Card 1: EFB PRESS PROCESS TELEMETRY */}
                <div
                  className={cn(
                    'relative overflow-hidden rounded-xl border p-3.5 backdrop-blur-md transition-all xl:rounded-2xl xl:p-5',
                    isLight
                      ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                      : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                  )}
                >
                  <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/60" />
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border',
                          isLight ? 'border-slate-200 bg-white/80' : 'border-white/[0.08] bg-white/[0.04]'
                        )}
                      >
                        <SlidersHorizontal className="h-4 w-4 text-[#20D6C5]" />
                      </div>
                      <div>
                        <p className={cn('font-display text-xs font-semibold tracking-wide', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                          EFB PRESS {activeUnit.id} · PROCESS TELEMETRY
                        </p>
                        <p className="text-[10px] text-[#7E8C98]">Live Screw Press &amp; Oil Extraction</p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider',
                        isLight ? 'border-slate-200 bg-slate-100/80' : 'border-white/10 bg-white/[0.04]',
                        activeUnit.status === 'running' ? 'text-[#36D17C]' : 'text-[#89949E]'
                      )}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', activeUnit.status === 'running' ? 'bg-[#36D17C]' : 'bg-[#89949E]')} />
                      {activeUnit.statusLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className={cn('rounded-xl border px-2.5 py-2', isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/[0.08] bg-white/[0.03]')}>
                      <span className="block text-[9px] font-semibold tracking-wider text-[#7E8C98]">MOTOR LOAD</span>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="font-display text-base font-bold text-[#20D6C5] tabular-nums">{activeUnit.motorLoadA.toFixed(1)}</span>
                        <span className="text-[10px] text-[#89949E]">A</span>
                      </div>
                    </div>
                    <div className={cn('rounded-xl border px-2.5 py-2', isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/[0.08] bg-white/[0.03]')}>
                      <span className="block text-[9px] font-semibold tracking-wider text-[#7E8C98]">THROUGHPUT</span>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="font-display text-base font-bold text-[#FFAD32] tabular-nums">{activeUnit.throughputTph.toFixed(1)}</span>
                        <span className="text-[10px] text-[#89949E]">TPH</span>
                      </div>
                    </div>
                    <div className={cn('rounded-xl border px-2.5 py-2', isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/[0.08] bg-white/[0.03]')}>
                      <span className="block text-[9px] font-semibold tracking-wider text-[#7E8C98]">HYD SETPOINT</span>
                      <div className="mt-1 flex items-baseline gap-1">
                        <input
                          type="text"
                          value={hydTargetBar}
                          onChange={(e) => setHydTargetBar(e.target.value)}
                          className={cn(
                            'w-11 rounded-md border px-1.5 py-0.5 text-center font-display text-xs font-bold text-[#20D6C5] tabular-nums focus:border-[#20D6C5] focus:outline-none',
                            isLight ? 'border-slate-200 bg-white' : 'border-white/15 bg-black/30'
                          )}
                        />
                        <span className="text-[10px] text-[#89949E]">Bar</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: HYDRAULIC CONE & DRIVE CONTROL */}
                <div
                  className={cn(
                    'relative overflow-hidden rounded-xl border p-3.5 backdrop-blur-md transition-all xl:rounded-2xl xl:p-5',
                    isLight
                      ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                      : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                  )}
                >
                  <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#36D17C]/60" />
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border',
                          isLight ? 'border-slate-200 bg-white/80' : 'border-white/[0.08] bg-white/[0.04]'
                        )}
                      >
                        <Wrench className="h-4 w-4 text-[#36D17C]" />
                      </div>
                      <div>
                        <p className={cn('font-display text-xs font-semibold tracking-wide', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                          EFB PRESS {activeUnit.id} · HYDRAULIC &amp; CONE
                        </p>
                        <p className="text-[10px] text-[#7E8C98]">Cone Pressure &amp; Drive Interlock</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAutoMode((v) => !v)}
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider transition-all',
                        autoMode
                          ? 'border-[#20D6C5]/40 bg-[#20D6C5] text-[#0B1118]'
                          : isLight
                            ? 'border-slate-300 bg-slate-100 text-slate-700'
                            : 'border-white/15 bg-white/[0.06] text-[#B9C4CE]'
                      )}
                    >
                      {autoMode ? 'AUTO' : 'MANUAL'}
                    </button>
                  </div>

                  <div className={cn('rounded-xl border px-3 py-2.5', isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/[0.08] bg-white/[0.03]')}>
                    <div className="flex items-center justify-between gap-3">
                      <span className={cn('text-xs font-semibold tracking-wider', isLight ? 'text-slate-800' : 'text-[#E2E8F0]')}>
                        HYDRAULIC CONE OPENING
                      </span>
                      <span className="font-display text-sm font-bold text-[#20D6C5] tabular-nums">{conePressurePct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={conePressurePct}
                      onChange={(e) => setConePressurePct(Number(e.target.value))}
                      className="mt-2 h-1.5 w-full cursor-pointer accent-[#20D6C5]"
                    />
                  </div>
                </div>
              </>
            }
          />
        </div>
      ) : (
        <EfbOverview3D isLight={isLight} />
      )}
    </motion.div>
  )
}
