import { useState } from 'react'
import { motion } from 'framer-motion'
import { SlidersHorizontal, Wrench } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { BpvVessel3D } from '@/components/stations/sterilizer3d/BpvVessel3D'
import { SterilizerLine3D } from '@/components/stations/sterilizer3d/SterilizerLine3D'
import { SterilizerOverview3D } from '@/components/stations/sterilizer3d/SterilizerOverview3D'
import type { Sterilizer3DUnitData } from '@/components/stations/sterilizer3d/types'
import { SterilizerSettingsPanel } from '@/components/stations/SterilizerSettingsPanel'
import { SterilizerTrendCharts } from '@/components/stations/SterilizerTrendCharts'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

type ValveState = 'OPEN' | 'CLOSE'
type SterilizerStatus = 'RUN' | 'STOP' | 'EMERGENCY'

interface SterilizerUnitData {
  id: number
  name: string
  status: SterilizerStatus
  recipe: string
  actualStep: string
  totalTime: string
  doorIn: ValveState
  doorOut: ValveState
  pressure: number
  temp: number
  exhaustSteam: ValveState
  inletSteam1: ValveState
  inletSteam2Percent: number
  flashing: ValveState
  reliefCondensate: ValveState
  condensate: ValveState
}

const INITIAL_STERILIZERS: SterilizerUnitData[] = [
  {
    id: 1,
    name: 'STERILIZER 1',
    status: 'RUN',
    recipe: 'UNFRESH',
    actualStep: 'Step 2',
    totalTime: '6 min',
    doorIn: 'CLOSE',
    doorOut: 'CLOSE',
    pressure: 0.52,
    temp: 95.26,
    exhaustSteam: 'CLOSE',
    inletSteam1: 'OPEN',
    inletSteam2Percent: 100,
    flashing: 'OPEN',
    reliefCondensate: 'CLOSE',
    condensate: 'CLOSE',
  },
  {
    id: 2,
    name: 'STERILIZER 2',
    status: 'STOP',
    recipe: 'UNFRESH',
    actualStep: 'Step 9',
    totalTime: '35 min',
    doorIn: 'CLOSE',
    doorOut: 'CLOSE',
    pressure: 2.45,
    temp: 127.44,
    exhaustSteam: 'CLOSE',
    inletSteam1: 'CLOSE',
    inletSteam2Percent: 0,
    flashing: 'CLOSE',
    reliefCondensate: 'CLOSE',
    condensate: 'CLOSE',
  },
  {
    id: 3,
    name: 'STERILIZER 3',
    status: 'EMERGENCY',
    recipe: 'UNFRESH',
    actualStep: 'Step 1',
    totalTime: '0 min',
    doorIn: 'CLOSE',
    doorOut: 'CLOSE',
    pressure: 0.03,
    temp: 76.18,
    exhaustSteam: 'OPEN',
    inletSteam1: 'CLOSE',
    inletSteam2Percent: 0,
    flashing: 'CLOSE',
    reliefCondensate: 'OPEN',
    condensate: 'OPEN',
  },
  {
    id: 4,
    name: 'STERILIZER 4',
    status: 'STOP',
    recipe: 'UNFRESH',
    actualStep: 'Step 11',
    totalTime: '51 min',
    doorIn: 'CLOSE',
    doorOut: 'CLOSE',
    pressure: 1.05,
    temp: 270.85,
    exhaustSteam: 'OPEN',
    inletSteam1: 'CLOSE',
    inletSteam2Percent: 0,
    flashing: 'CLOSE',
    reliefCondensate: 'OPEN',
    condensate: 'CLOSE',
  },
]

export function SterilizerStationMimic() {
  const [units, setUnits] = useState<SterilizerUnitData[]>(INITIAL_STERILIZERS)
  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') ?? 'overview'
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  // Line 1..4 detail control state
  const [holdTargetBar, setHoldTargetBar] = useState('2.85')
  const [actuatorOpening, setActuatorOpening] = useState(78)
  const [actuatorAuto, setActuatorAuto] = useState(true)

  // BPV state
  const [bpvMakeUp, setBpvMakeUp] = useState<ValveState>('CLOSE')
  const [bpvSurplus, setBpvSurplus] = useState<ValveState>('OPEN')

  const isBpvTab = activeTab === 'bpv'
  const isTrendTab = activeTab === 'trend'
  const isSettingsView = activeTab === 'settings'
  const lineMatch = /^line-(\d)$/.exec(activeTab)
  const activeLineNumber = lineMatch ? Number(lineMatch[1]) : null
  const activeLineUnit =
    activeLineNumber !== null ? units.find((u) => u.id === activeLineNumber) ?? units[0] : null

  const toggleValve = (
    unitId: number,
    field: 'exhaustSteam' | 'inletSteam1' | 'flashing' | 'reliefCondensate' | 'condensate'
  ) => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id === unitId
          ? { ...u, [field]: u[field] === 'OPEN' ? 'CLOSE' : 'OPEN' }
          : u
      )
    )
  }

  const toggleDoor = (unitId: number, door: 'doorIn' | 'doorOut') => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id === unitId ? { ...u, [door]: u[door] === 'OPEN' ? 'CLOSE' : 'OPEN' } : u
      )
    )
  }

  const toLine3DUnit = (u: SterilizerUnitData): Sterilizer3DUnitData => ({
    id: u.id,
    code: `ST-0${u.id}`,
    name: u.name,
    status: u.status === 'RUN' ? 'running' : u.status === 'EMERGENCY' ? 'alarm' : 'idle',
    statusLabel: u.status,
    pressureBar: u.pressure,
    temperatureC: u.temp,
    recipe: u.recipe,
    actualStep: u.actualStep,
    totalTime: u.totalTime,
    cycleStatus: u.actualStep,
    elapsedTime: u.totalTime,
    alarmStatus: u.status === 'EMERGENCY' ? 'Emergency Stop' : 'Normal',
    doorIn: u.doorIn,
    doorOut: u.doorOut,
    inletValve: u.inletSteam1,
    inletSteam2Percent: u.inletSteam2Percent,
    flashingValve: u.flashing,
    exhaustValve: u.exhaustSteam,
    condensateValve: u.condensate,
  })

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
            {isSettingsView
              ? 'Sterilizer Station — Parameter & Safety Settings'
              : isTrendTab
                ? 'Sterilizer Station — Cycle Trend Analytics'
                : isBpvTab
                  ? 'Back Pressure Vessel (BPV) — Steam Distribution'
                  : activeLineUnit
                    ? `Sterilizer Line ${activeLineUnit.id} — Process Control`
                    : 'Sterilizer Station (4 Vertical Vessels)'}
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#7E8C98]">
          {!isTrendTab && !isSettingsView && (
            <span className="hidden sm:inline">(Click any valve tag to toggle)</span>
          )}
        </div>
      </div>

      {isSettingsView ? (
        <SterilizerSettingsPanel />
      ) : isTrendTab ? (
        <SterilizerTrendCharts />
      ) : isBpvTab ? (
        /* Back Pressure Vessel (BPV) 3D Mimic */
        <BpvVessel3D
          isLight={isLight}
          makeUp={bpvMakeUp}
          surplus={bpvSurplus}
          onToggleMakeUp={() => setBpvMakeUp((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
          onToggleSurplus={() => setBpvSurplus((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
        />
      ) : activeLineUnit ? (
        /* Single Line (LINE 1..4) Unified 3D Detail Mimic + Integrated Control Cards */
        <div
          className={cn(
            'rounded-2xl border p-1.5 transition-colors',
            isLight
              ? 'border-slate-200/80 bg-slate-100/75'
              : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <SterilizerLine3D
            unit={toLine3DUnit(activeLineUnit)}
            isLight={isLight}
            onToggleDoor={(door) => toggleDoor(activeLineUnit.id, door)}
            onToggleValve={(key) => {
              const fieldMap = {
                inletValve: 'inletSteam1',
                exhaustValve: 'exhaustSteam',
                flashingValve: 'flashing',
                condensateValve: 'condensate',
              } as const
              toggleValve(activeLineUnit.id, fieldMap[key])
            }}
            rightOverlay={
              <>
              {/* Card 1: VESSEL STEAM & CYCLE PROFILE */}
              <div
                className={cn(
                  'relative overflow-hidden rounded-xl border p-3.5 backdrop-blur-md transition-all duration-300 lg:p-4 xl:rounded-2xl xl:p-5',
                  isLight
                    ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                    : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                )}
              >
                <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/60" />
                <div className="mb-3 flex items-center justify-between gap-2 xl:mb-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border xl:h-8 xl:w-8',
                        isLight
                          ? 'border-slate-200 bg-white/80'
                          : 'border-white/[0.08] bg-white/[0.04]'
                      )}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#20D6C5] xl:h-4 xl:w-4" />
                    </div>
                    <div>
                      <p
                        className={cn(
                          'font-display text-[10px] font-semibold tracking-wide lg:text-xs xl:text-[13px]',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        VESSEL {activeLineUnit.id} · STEAM &amp; CYCLE PROFILE
                      </p>
                      <p className="text-[9px] text-[#7E8C98] xl:text-[10px]">
                        Live Chamber Telemetry &amp; Sterilization Phase
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider',
                      isLight
                        ? 'border-slate-200 bg-slate-100/80'
                        : 'border-white/10 bg-white/[0.04]',
                      activeLineUnit.status === 'RUN' && 'text-[#36D17C]',
                      activeLineUnit.status === 'EMERGENCY' && 'text-[#FF653F]',
                      activeLineUnit.status === 'STOP' &&
                        (isLight ? 'text-slate-600' : 'text-[#B9C4CE]')
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        activeLineUnit.status === 'RUN' && 'bg-[#36D17C]',
                        activeLineUnit.status === 'EMERGENCY' && 'bg-[#FF653F]',
                        activeLineUnit.status === 'STOP' && 'bg-[#89949E]'
                      )}
                    />
                    {activeLineUnit.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 xl:gap-2.5">
                  <div
                    className={cn(
                      'rounded-xl border px-2.5 py-2 xl:px-3',
                      isLight
                        ? 'border-slate-200/80 bg-white/75'
                        : 'border-white/[0.08] bg-white/[0.03]'
                    )}
                  >
                    <p className="text-[8.5px] font-semibold uppercase tracking-wider text-[#7E8C98]">
                      CHAMBER PRESS
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-[#20D6C5] tabular-nums">
                      {activeLineUnit.pressure.toFixed(2)}{' '}
                      <span className="text-[10px] font-normal text-[#7E8C98]">Bar</span>
                    </p>
                  </div>

                  <div
                    className={cn(
                      'rounded-xl border px-2.5 py-2 xl:px-3',
                      isLight
                        ? 'border-slate-200/80 bg-white/75'
                        : 'border-white/[0.08] bg-white/[0.03]'
                    )}
                  >
                    <p className="text-[8.5px] font-semibold uppercase tracking-wider text-[#7E8C98]">
                      CHAMBER TEMP
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-[#FFAD32] tabular-nums">
                      {activeLineUnit.temp.toFixed(1)}{' '}
                      <span className="text-[10px] font-normal text-[#7E8C98]">°C</span>
                    </p>
                  </div>

                  <div
                    className={cn(
                      'rounded-xl border px-2.5 py-2 xl:px-3',
                      isLight
                        ? 'border-slate-200/80 bg-white/75'
                        : 'border-white/[0.08] bg-white/[0.03]'
                    )}
                  >
                    <p className="text-[8.5px] font-semibold uppercase tracking-wider text-[#7E8C98]">
                      HOLD TARGET
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      <input
                        type="text"
                        value={holdTargetBar}
                        onChange={(e) => setHoldTargetBar(e.target.value)}
                        className={cn(
                          'w-12 rounded-md border px-1 py-0.5 text-center font-display text-xs font-bold focus:border-[#20D6C5] focus:outline-none',
                          isLight
                            ? 'border-slate-200 bg-white text-[#0284C7]'
                            : 'border-white/12 bg-[#0B1118]/70 text-[#20D6C5]'
                        )}
                      />
                      <span className="text-[10px] text-[#7E8C98]">Bar</span>
                    </div>
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-2 xl:mt-2.5 xl:gap-2.5">
                  {[
                    { label: 'ACTIVE STEP', val: activeLineUnit.actualStep },
                    { label: 'ELAPSED', val: activeLineUnit.totalTime },
                    { label: 'RECIPE', val: activeLineUnit.recipe },
                  ].map((meta) => (
                    <div
                      key={meta.label}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-2.5 py-1.5 xl:px-3',
                        isLight
                          ? 'border-slate-200/80 bg-white/65'
                          : 'border-white/[0.07] bg-white/[0.025]'
                      )}
                    >
                      <span className="text-[8.5px] font-semibold uppercase text-[#7E8C98]">
                        {meta.label}
                      </span>
                      <span
                        className={cn(
                          'font-mono text-[10px] font-bold',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        {meta.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 2: VESSEL ACTUATOR & DOOR INTERLOCK */}
              <div
                className={cn(
                  'relative overflow-hidden rounded-xl border p-3.5 backdrop-blur-md transition-all duration-300 lg:p-4 xl:rounded-2xl xl:p-5',
                  isLight
                    ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                    : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                )}
              >
                <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#36D17C]/70" />
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border xl:h-8 xl:w-8',
                        isLight
                          ? 'border-slate-200 bg-white/80'
                          : 'border-white/[0.08] bg-white/[0.04]'
                      )}
                    >
                      <Wrench className="h-3.5 w-3.5 text-[#36D17C] xl:h-4 xl:w-4" />
                    </div>
                    <div>
                      <p
                        className={cn(
                          'font-display text-[10px] font-semibold tracking-wide lg:text-xs xl:text-[13px]',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        VESSEL {activeLineUnit.id} · ACTUATOR &amp; DOOR INTERLOCK
                      </p>
                      <p className="text-[9px] text-[#7E8C98] xl:text-[10px]">
                        Steam Supply Valve Position &amp; Hatch Safety Status
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActuatorAuto((v) => !v)}
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[9px] font-bold tracking-wider transition-colors',
                      actuatorAuto
                        ? 'bg-[#20D6C5] text-[#0B1118]'
                        : isLight
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-white/10 text-[#B9C4CE]'
                    )}
                  >
                    {actuatorAuto ? 'AUTO' : 'MANUAL'}
                  </button>
                </div>

                <div className="mb-2.5 grid grid-cols-2 gap-2">
                  {[
                    { label: 'INLET HATCH', value: activeLineUnit.doorIn },
                    { label: 'OUTLET HATCH', value: activeLineUnit.doorOut },
                  ].map((hatch) => (
                    <div
                      key={hatch.label}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3 py-1.5',
                        isLight
                          ? 'border-slate-200/80 bg-white/75'
                          : 'border-white/[0.08] bg-white/[0.03]'
                      )}
                    >
                      <span className="text-[9.5px] font-semibold uppercase text-[#7E8C98]">
                        {hatch.label}
                      </span>
                      <span
                        className={cn(
                          'font-mono text-[10px] font-bold',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        {hatch.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div
                  className={cn(
                    'rounded-xl border px-3 py-2.5',
                    isLight
                      ? 'border-slate-200/80 bg-white/75'
                      : 'border-white/[0.08] bg-white/[0.03]'
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        'text-[10px] font-semibold tracking-wider xl:text-xs',
                        isLight ? 'text-slate-800' : 'text-[#E2E8F0]'
                      )}
                    >
                      STEAM SUPPLY OPENING
                    </span>
                    <span className="font-display text-xs font-bold text-[#20D6C5] tabular-nums xl:text-sm">
                      {actuatorOpening}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={actuatorOpening}
                    onChange={(e) => setActuatorOpening(Number(e.target.value))}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#20D6C5]"
                  />
                </div>
              </div>
              </>
            }
          />
        </div>
      ) : (
        /* Overview: 3D Digital Twin (4 Vertical Vessels) */
        <SterilizerOverview3D isLight={isLight} />
      )}
    </motion.div>
  )
}
