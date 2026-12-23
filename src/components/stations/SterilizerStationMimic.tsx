import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, SlidersHorizontal, Wrench } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import bpvVesselImg from '@/assets/bpv-vessel.png'
import sterilizerSingleImg from '@/assets/sterilizer-single.png'
import sterilizersImg from '@/assets/sterilizer.png'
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

function TagBadge({
  label,
  value,
  valueColor = 'default',
  isLight = false,
  onClick,
  className,
}: {
  label: string
  value: string
  valueColor?: 'default' | 'red' | 'green' | 'muted'
  isLight?: boolean
  onClick?: () => void
  className?: string
}) {
  const isOpen = value === 'OPEN'
  const isClose = value === 'CLOSE'

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') onClick()
          }
          : undefined
      }
      className={cn(
        'group relative w-[86px] overflow-hidden rounded-lg border px-1.5 py-1 backdrop-blur-md select-none transition-all duration-200 sm:w-[96px] lg:w-[104px] lg:px-2 lg:py-1.5 xl:w-[112px] xl:rounded-xl xl:px-2.5',
        isLight
          ? 'border-slate-200/90 bg-white/90 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)]'
          : 'border-white/12 bg-[#0E1722]/85 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]',
        onClick &&
        'cursor-pointer hover:-translate-y-0.5 hover:border-[#20D6C5]/60 hover:shadow-[0_0_18px_rgba(32,214,197,0.28)]',
        className
      )}
    >
      {/* Top subtle accent line */}
      <span
        className={cn(
          'absolute inset-x-2 top-0 h-[1.5px] rounded-full',
          valueColor === 'red'
            ? 'bg-[#FF653F]/80'
            : isOpen
              ? 'bg-[#36D17C]/80'
              : 'bg-[#20D6C5]/60'
        )}
      />

      {/* Label Row */}
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'truncate text-[6.5px] font-semibold uppercase tracking-wider sm:text-[7px] lg:text-[7.5px] xl:text-[8px]',
            isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'
          )}
        >
          {label}
        </span>
        <span
          className={cn(
            'h-1 w-1 shrink-0 rounded-full xl:h-1.5 xl:w-1.5',
            valueColor === 'red'
              ? 'bg-[#FF653F]'
              : isOpen
                ? 'bg-[#36D17C] shadow-[0_0_6px_#36D17C]'
                : isClose
                  ? isLight
                    ? 'bg-slate-400'
                    : 'bg-[#7E8C98]'
                  : 'bg-[#20D6C5]'
          )}
        />
      </div>

      {/* Value Row */}
      <div
        className={cn(
          'mt-0.5 font-display text-[9px] font-bold tracking-tight tabular-nums sm:text-[9.5px] lg:text-[10px] xl:text-[11px]',
          valueColor === 'red' && (isLight ? 'text-[#E11D48]' : 'text-[#FF653F]'),
          valueColor === 'green' && (isLight ? 'text-[#16A34A]' : 'text-[#36D17C]'),
          valueColor === 'muted' && (isLight ? 'italic text-slate-400' : 'italic text-[#7E8C98]'),
          valueColor === 'default' &&
          (isOpen
            ? isLight
              ? 'text-[#16A34A]'
              : 'text-[#36D17C]'
            : isLight
              ? 'text-slate-900'
              : 'text-[#F4F7FA]')
        )}
      >
        {value}
      </div>
    </div>
  )
}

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
        /* Back Pressure Vessel (BPV) Mimic */
        <div
          className={cn(
            'overflow-x-auto rounded-2xl border p-4 transition-colors',
            isLight
              ? 'border-slate-200/80 bg-slate-100/75'
              : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <div className="relative mx-auto min-w-[680px] max-w-[880px] py-2">
            <img
              src={bpvVesselImg}
              alt="Back Pressure Vessel (BPV)"
              className="pointer-events-none block h-auto w-full select-none object-contain"
            />

            <div className="pointer-events-none absolute inset-0">
              <div className="pointer-events-auto relative h-full w-full">
                {/* Top-Left Summary Card: BACK PRESSURE VESSEL (matching Sterilizer Overview card size) */}
                <div
                  className={cn(
                    'absolute left-[2%] top-[2%] z-20 w-[190px] overflow-hidden rounded-xl border backdrop-blur-md transition-all xl:w-[210px]',
                    isLight
                      ? 'border-slate-200/90 bg-white/92 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)]'
                      : 'border-white/12 bg-[#0E1722]/88 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between gap-1 border-b px-2.5 py-1',
                      isLight
                        ? 'border-slate-200/80 bg-gradient-to-r from-[#20D6C5]/15 to-transparent'
                        : 'border-white/10 bg-gradient-to-r from-[#20D6C5]/20 to-transparent'
                    )}
                  >
                    <span
                      className={cn(
                        'whitespace-nowrap font-display text-[9px] font-bold tracking-wide xl:text-[10px]',
                        isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                      )}
                    >
                      BACK PRESSURE VESSEL
                    </span>
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#36D17C] shadow-[0_0_6px_#36D17C]" />
                  </div>

                  <div
                    className={cn(
                      'divide-y px-2.5 py-1 text-[8px] tabular-nums xl:text-[9px]',
                      isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
                    )}
                  >
                    <div className="flex items-center justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        STATUS
                      </span>
                      <span className="font-bold text-[#36D17C]">AUTO</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBpvMakeUp((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
                      className="flex w-full items-center justify-between py-0.5 text-left transition-opacity hover:opacity-80"
                    >
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        MAKE-UP
                      </span>
                      <span
                        className={cn(
                          'font-bold',
                          bpvMakeUp === 'OPEN' ? 'text-[#36D17C]' : 'text-[#FF653F]'
                        )}
                      >
                        {bpvMakeUp}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBpvSurplus((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
                      className="flex w-full items-center justify-between py-0.5 text-left transition-opacity hover:opacity-80"
                    >
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        SURPLUS
                      </span>
                      <span
                        className={cn(
                          'font-bold',
                          bpvSurplus === 'OPEN' ? 'text-[#36D17C]' : 'text-[#FF653F]'
                        )}
                      >
                        {bpvSurplus}
                      </span>
                    </button>
                    <div className="flex items-center justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        PRESSURE
                      </span>
                      <span className="font-display text-[10px] font-bold text-[#36D17C] xl:text-[11px]">
                        3.06 <span className="text-[7.5px] font-medium">BAR</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mid-Left Boiler Pressure Tag */}
                <div className="absolute left-[1%] top-[46%] z-20">
                  <TagBadge
                    label="BOILER PRESSURE"
                    value="23.49 Bar"
                    valueColor="green"
                    isLight={isLight}
                  />
                </div>

                {/* Top-Center Safety / Relief Valve Tag */}
                <div className="absolute left-[43%] top-[8%] z-20">
                  <TagBadge
                    label="SAFETY VALVE"
                    value="NORMAL"
                    valueColor="green"
                    isLight={isLight}
                  />
                </div>

                {/* Bottom-Center Make-Up / Drain Valve Tag */}
                <div className="absolute bottom-[5%] left-[60%] z-20">
                  <TagBadge
                    label="MAKE-UP VALVE"
                    value={bpvMakeUp === 'OPEN' ? '45 %' : '0 %'}
                    valueColor={bpvMakeUp === 'OPEN' ? 'green' : 'default'}
                    isLight={isLight}
                    onClick={() => setBpvMakeUp((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
                  />
                </div>

                {/* Center Vessel Pressure Tag */}
                <div className="absolute left-[51%] top-[54%] z-20">
                  <TagBadge
                    label="PRESSURE BPV"
                    value="3.06 BAR"
                    valueColor="green"
                    isLight={isLight}
                  />
                </div>

                {/* Top-Right Atmospheric Vent Label */}
                <div
                  className={cn(
                    'absolute right-[2%] top-[22%] z-20 flex flex-col items-center text-[8px] font-bold tracking-wider',
                    isLight ? 'text-slate-700' : 'text-[#B9C4CE]'
                  )}
                >
                  <ArrowRight className="h-3.5 w-3.5 text-[#20D6C5]" />
                  <span>TO ATMOSFER</span>
                </div>

                {/* Right Blow-Off Valve Tag */}
                <div className="absolute right-[2%] top-[41%] z-20">
                  <TagBadge
                    label="BLOW-OFF VALVE"
                    value={bpvSurplus === 'OPEN' ? '84 %' : '0 %'}
                    valueColor={bpvSurplus === 'OPEN' ? 'green' : 'default'}
                    isLight={isLight}
                    onClick={() => setBpvSurplus((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : activeLineUnit ? (
        /* Single Line (LINE 1..4) Detail Mimic + Modulate Settings */
        <div
          className={cn(
            'overflow-x-auto rounded-2xl border p-4 transition-colors',
            isLight
              ? 'border-slate-200/80 bg-slate-100/75'
              : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <div className="mx-auto flex max-w-[960px] flex-col items-start justify-center gap-6 lg:flex-row">
            {/* Compact Single Vessel Mimic (Left) */}
            <div className="relative w-full max-w-[460px] shrink-0 overflow-x-auto">
              <div className="relative min-w-[400px] pt-1 pb-2">
                <img
                  src={sterilizerSingleImg}
                  alt={`Sterilizer Line ${activeLineUnit.id}`}
                  className="pointer-events-none block h-auto w-full select-none object-contain"
                />

                {/* Tag Cards matching Overview TagBadge styling */}
                <div className="pointer-events-none absolute inset-0">
                  <div className="pointer-events-auto relative h-full w-full">
                    {/* Exhaust Steam Top Right (by outlet riser & blue valve) */}
                    <div className="absolute right-[1%] top-[5%] z-20">
                      <TagBadge
                        label="EXHAUST VALVE"
                        value={activeLineUnit.exhaustSteam}
                        isLight={isLight}
                        onClick={() => toggleValve(activeLineUnit.id, 'exhaustSteam')}
                      />
                    </div>

                    {/* Inlet Steam 1 (above lower-left inlet pipe) */}
                    <div className="absolute left-[1%] top-[38%] z-20">
                      <TagBadge
                        label="STEAM INLET 1"
                        value={activeLineUnit.inletSteam1}
                        isLight={isLight}
                        onClick={() => toggleValve(activeLineUnit.id, 'inletSteam1')}
                      />
                    </div>

                    {/* Inlet Steam 2 (by lower-left inlet valve & gauge) */}
                    <div className="absolute left-[1%] top-[53%] z-20">
                      <TagBadge
                        label="STEAM INLET 2"
                        value={`${activeLineUnit.inletSteam2Percent} %`}
                        isLight={isLight}
                      />
                    </div>

                    {/* Flashing Valve (below lower-left inlet pipe) */}
                    <div className="absolute left-[1%] top-[68%] z-20">
                      <TagBadge
                        label="FLASHING VALVE"
                        value={activeLineUnit.flashing}
                        isLight={isLight}
                        onClick={() => toggleValve(activeLineUnit.id, 'flashing')}
                      />
                    </div>

                    {/* Pressure (Upper Smooth Vessel Body) */}
                    <div className="absolute left-[34%] top-[28%] z-20">
                      <TagBadge
                        label="VESSEL PRESSURE"
                        value={`${activeLineUnit.pressure.toFixed(2)} Bar`}
                        valueColor="red"
                        isLight={isLight}
                      />
                    </div>

                    {/* Temperature (Right of Hatch Door) */}
                    <div className="absolute right-[8%] top-[48%] z-20">
                      <TagBadge
                        label="VESSEL TEMP"
                        value={`${activeLineUnit.temp.toFixed(2)} °C`}
                        valueColor="red"
                        isLight={isLight}
                      />
                    </div>

                    {/* Condensate Drain (Bottom Right Pipe & Blue Valve) */}
                    <div className="absolute bottom-[18%] right-[2%] z-20">
                      <TagBadge
                        label="CONDENSATE"
                        value={activeLineUnit.condensate}
                        isLight={isLight}
                        onClick={() => toggleValve(activeLineUnit.id, 'condensate')}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side Control Panels: Original SAMOPI Vessel Cards */}
            <div className="flex w-full max-w-[440px] flex-col gap-3">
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
            </div>
          </div>
        </div>
      ) : (
        /* Overview (4 Vertical Vessels) */
        <div
          className={cn(
            'overflow-x-auto rounded-2xl border p-4 transition-colors',
            isLight
              ? 'border-slate-200/80 bg-slate-100/75'
              : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <div className="mx-auto min-w-[820px] max-w-[1060px]">
            {/* Top Supply Pressures + 4 Summary Cards Row (zero overlap with vessel tags) */}
            <div className="mb-3 flex items-stretch gap-2.5">
              <div className="flex shrink-0 flex-col justify-center gap-2">
                <TagBadge label="BPV PRESSURE" value="2.16 Bar" valueColor="red" isLight={isLight} />
                <TagBadge
                  label="BOILER PRESSURE"
                  value="23.38 Bar"
                  valueColor="red"
                  isLight={isLight}
                />
              </div>

              <div className="grid flex-1 grid-cols-4 gap-2.5">
                {units.map((unit) => (
                  <div
                    key={unit.id}
                    className={cn(
                      'overflow-hidden rounded-xl border backdrop-blur-md transition-all',
                      isLight
                        ? 'border-slate-200/90 bg-white/92 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)]'
                        : 'border-white/12 bg-[#0E1722]/88 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]'
                    )}
                  >
                    <div
                      className={cn(
                        'flex items-center justify-between gap-1 border-b px-2.5 py-1',
                        isLight
                          ? 'border-slate-200/80 bg-gradient-to-r from-[#20D6C5]/15 to-transparent'
                          : 'border-white/10 bg-gradient-to-r from-[#20D6C5]/20 to-transparent'
                      )}
                    >
                      <span
                        className={cn(
                          'whitespace-nowrap font-display text-[9px] font-bold tracking-wide xl:text-[10px]',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        {unit.name}
                      </span>
                      <span
                        className={cn(
                          'inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-[1px] text-[6.5px] font-bold tracking-wide xl:text-[7.5px]',
                          isLight
                            ? 'border-slate-200 bg-slate-100/80'
                            : 'border-white/10 bg-white/[0.04]',
                          unit.status === 'RUN' && 'text-[#36D17C]',
                          unit.status === 'EMERGENCY' && 'text-[#FF653F]',
                          unit.status === 'STOP' &&
                            (isLight ? 'text-slate-600' : 'text-[#B9C4CE]')
                        )}
                      >
                        <span
                          className={cn(
                            'h-1 w-1 rounded-full',
                            unit.status === 'RUN' && 'bg-[#36D17C]',
                            unit.status === 'EMERGENCY' && 'bg-[#FF653F]',
                            unit.status === 'STOP' && 'bg-[#89949E]'
                          )}
                        />
                        {unit.status}
                      </span>
                    </div>
                    <div
                      className={cn(
                        'divide-y px-2.5 py-1 text-[8px] tabular-nums xl:text-[9px]',
                        isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
                      )}
                    >
                      <div className="flex justify-between py-0.5">
                        <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>STATUS</span>
                        <span
                          className={cn(
                            'font-bold',
                            unit.status === 'RUN' && (isLight ? 'text-[#16A34A]' : 'text-[#36D17C]'),
                            unit.status === 'EMERGENCY' &&
                            (isLight ? 'text-[#E11D48]' : 'text-[#FF653F]'),
                            unit.status === 'STOP' && (isLight ? 'text-slate-900' : 'text-[#F4F7FA]')
                          )}
                        >
                          {unit.status}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>RECIPE</span>
                        <span className={cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')}>
                          {unit.recipe}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>ACTUAL STEP</span>
                        <span className={cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')}>
                          {unit.actualStep}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>TOTAL TIME</span>
                        <span className={cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')}>
                          {unit.totalTime}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>DOOR (IN / OUT)</span>
                        <span className={cn('font-semibold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                          {unit.doorIn} / {unit.doorOut}
                        </span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>PRESSURE / TEMP</span>
                        <span className={cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')}>
                          {unit.pressure.toFixed(2)} Bar · {unit.temp.toFixed(1)}°C
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Sterilizer Image + Well-Spaced Pipe Tags */}
            <div className="relative">
              <img
                src={sterilizersImg}
                alt="Sterilizer Station 1 to 4"
                className="pointer-events-none block h-auto w-full select-none object-contain"
              />

              <div className="pointer-events-none absolute inset-0 grid grid-cols-4">
                {units.map((unit) => (
                  <div key={unit.id} className="pointer-events-auto relative h-full">
                    {/* Exhaust Steam Tag (Top Right Pipe & Blue Valve) */}
                    <div className="absolute right-[2%] top-[4%] z-20">
                      <TagBadge
                        label="EXHAUST VALVE"
                        value={unit.exhaustSteam}
                        isLight={isLight}
                        onClick={() => toggleValve(unit.id, 'exhaustSteam')}
                      />
                    </div>

                    {/* Inlet Steam 1 (Mid Left above Inlet Pipe) */}
                    <div className="absolute left-[2%] top-[44%] z-20">
                      <TagBadge
                        label="STEAM INLET 1"
                        value={unit.inletSteam1}
                        isLight={isLight}
                        onClick={() => toggleValve(unit.id, 'inletSteam1')}
                      />
                    </div>

                    {/* Inlet Steam 2 (Lower Left by Inlet Valve) */}
                    <div className="absolute left-[2%] top-[59%] z-20">
                      <TagBadge
                        label="STEAM INLET 2"
                        value={`${unit.inletSteam2Percent} %`}
                        isLight={isLight}
                      />
                    </div>

                    {/* Flashing (Bottom Left below Inlet Pipe) */}
                    <div className="absolute left-[2%] top-[74%] z-20">
                      <TagBadge
                        label="FLASHING VALVE"
                        value={unit.flashing}
                        isLight={isLight}
                        onClick={() => toggleValve(unit.id, 'flashing')}
                      />
                    </div>

                    {/* Condensate (Bottom Right Pipe & Blue Valve) */}
                    <div className="absolute bottom-[4%] right-[2%] z-20">
                      <TagBadge
                        label="CONDENSATE"
                        value={unit.condensate}
                        isLight={isLight}
                        onClick={() => toggleValve(unit.id, 'condensate')}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
