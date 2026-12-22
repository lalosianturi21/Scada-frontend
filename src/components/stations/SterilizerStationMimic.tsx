import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, MoreHorizontal, SlidersHorizontal, Wrench } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import bpvVesselImg from '@/assets/bpv-vessel.webp'
import sterilizerSingleImg from '@/assets/sterilizer-single.webp'
import sterilizersImg from '@/assets/sterilizers.webp'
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
        'group relative w-[74px] overflow-hidden rounded-lg border px-1.5 py-1 backdrop-blur-md select-none transition-all duration-200 sm:w-[84px] lg:w-[94px] lg:px-2 lg:py-1.5 xl:w-[104px] xl:rounded-xl xl:px-2.5',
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
  const activeView = searchParams.get('view') ?? 'process'
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  // Modulate Auto / Manual settings state for Line 1..4 detail view
  const [minVal, setMinVal] = useState('50')
  const [maxVal, setMaxVal] = useState('100')
  const [setPoint, setSetPoint] = useState('2.8')
  const [manualValue, setManualValue] = useState('100')

  // BPV state
  const [bpvMakeUp, setBpvMakeUp] = useState<ValveState>('CLOSE')
  const [bpvSurplus, setBpvSurplus] = useState<ValveState>('OPEN')

  const isBpvTab = activeTab === 'bpv'
  const isTrendTab = activeTab === 'trend'
  const isSettingsView = activeView === 'settings'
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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
          <div className="relative mx-auto min-w-[1080px] max-w-[1440px] py-4">
            <img
              src={bpvVesselImg}
              alt="Back Pressure Vessel (BPV)"
              className="pointer-events-none block h-auto w-full select-none object-contain"
            />

            <div className="pointer-events-none absolute inset-0">
              <div className="pointer-events-auto relative h-full w-full">
                {/* Top-Left Summary Card: BACK PRESSURE VESSEL */}
                <div
                  className={cn(
                    'absolute left-[13%] top-[4%] z-20 w-[200px] overflow-hidden rounded-xl border backdrop-blur-md transition-all xl:w-[228px] xl:rounded-2xl',
                    isLight
                      ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                      : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between gap-1 border-b px-3 py-1.5',
                      isLight
                        ? 'border-slate-200/80 bg-gradient-to-r from-[#20D6C5]/15 to-transparent'
                        : 'border-white/10 bg-gradient-to-r from-[#20D6C5]/20 to-transparent'
                    )}
                  >
                    <span
                      className={cn(
                        'font-display text-[9.5px] font-bold tracking-wider xl:text-[11px]',
                        isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                      )}
                    >
                      BACK PRESSURE VESSEL
                    </span>
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#36D17C] shadow-[0_0_6px_#36D17C]" />
                  </div>

                  <div
                    className={cn(
                      'divide-y px-3 py-1.5 text-[9.5px] tabular-nums xl:text-[10.5px]',
                      isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
                    )}
                  >
                    <div className="flex items-center justify-between py-1">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        STATUS
                      </span>
                      <span className="font-bold text-[#36D17C]">AUTO</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBpvMakeUp((v) => (v === 'OPEN' ? 'CLOSE' : 'OPEN'))}
                      className="flex w-full items-center justify-between py-1 text-left transition-opacity hover:opacity-80"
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
                      className="flex w-full items-center justify-between py-1 text-left transition-opacity hover:opacity-80"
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
                    <div className="flex items-center justify-between pt-1.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        PRESSURE
                      </span>
                      <span className="font-display text-sm font-bold text-[#36D17C] xl:text-base">
                        3.06 <span className="text-[10px] font-medium">BAR</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Mid-Left Boiler Pressure Tag */}
                <div className="absolute left-[5%] top-[47%] z-20">
                  <TagBadge
                    label="BOILER PRESSURE"
                    value="23.49 Bar"
                    valueColor="green"
                    isLight={isLight}
                  />
                </div>

                {/* Bottom-Left Make-Up Valve Position Card */}
                <div
                  className={cn(
                    'absolute bottom-[10%] left-[20%] z-20 w-[114px] overflow-hidden rounded-xl border px-2.5 py-2 backdrop-blur-md xl:w-[128px]',
                    isLight
                      ? 'border-slate-200/90 bg-white/90 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)]'
                      : 'border-white/12 bg-[#0E1722]/85 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]'
                  )}
                >
                  <span className="absolute inset-x-2 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/60" />
                  <p
                    className={cn(
                      'text-center text-[8px] font-semibold uppercase tracking-wider xl:text-[9px]',
                      isLight ? 'text-slate-900' : 'text-[#E2E8F0]'
                    )}
                  >
                    MAKE-UP VALVE
                  </p>
                  <p
                    className={cn(
                      'mt-0.5 text-center text-[7.5px] tracking-wider',
                      isLight ? 'text-slate-500' : 'text-[#7E8C98]'
                    )}
                  >
                    POSITION
                  </p>
                  <div
                    className={cn(
                      'mt-1.5 flex h-4 items-center justify-center rounded-md border text-[9.5px] font-bold',
                      isLight
                        ? 'border-slate-200 bg-slate-100 text-slate-900'
                        : 'border-white/10 bg-black/25 text-[#F4F7FA]'
                    )}
                  >
                    {bpvMakeUp === 'OPEN' ? '45%' : '0%'}
                  </div>
                </div>

                {/* Center Vessel Pressure Tag */}
                <div className="absolute bottom-[20%] left-[61%] z-20">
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
                    'absolute right-[3%] top-[15%] z-20 flex flex-col items-center text-[9px] font-bold tracking-wider',
                    isLight ? 'text-slate-700' : 'text-[#B9C4CE]'
                  )}
                >
                  <ArrowRight className="h-4 w-4 text-[#20D6C5]" />
                  <span>TO ATMOSFER</span>
                </div>

                {/* Right Blow-Off Valve Position Card */}
                <div
                  className={cn(
                    'absolute bottom-[37%] right-[2%] z-20 w-[114px] overflow-hidden rounded-xl border px-2.5 py-2 backdrop-blur-md xl:w-[128px]',
                    isLight
                      ? 'border-slate-200/90 bg-white/90 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)]'
                      : 'border-white/12 bg-[#0E1722]/85 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]'
                  )}
                >
                  <span className="absolute inset-x-2 top-0 h-[1.5px] rounded-full bg-[#36D17C]/80" />
                  <p
                    className={cn(
                      'text-center text-[8px] font-semibold uppercase tracking-wider xl:text-[9px]',
                      isLight ? 'text-slate-900' : 'text-[#E2E8F0]'
                    )}
                  >
                    BLOW-OFF VALVE
                  </p>
                  <p
                    className={cn(
                      'mt-0.5 text-center text-[7.5px] tracking-wider',
                      isLight ? 'text-slate-500' : 'text-[#7E8C98]'
                    )}
                  >
                    POSITION
                  </p>
                  <div
                    className={cn(
                      'relative mt-1.5 h-4 w-full overflow-hidden rounded-md border',
                      isLight
                        ? 'border-slate-200 bg-slate-100'
                        : 'border-white/10 bg-black/25'
                    )}
                  >
                    <div
                      className="h-full bg-gradient-to-r from-[#20D6C5] to-[#36D17C] transition-all duration-300"
                      style={{ width: bpvSurplus === 'OPEN' ? '84%' : '0%' }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[9.5px] font-bold text-[#0B1118]">
                      {bpvSurplus === 'OPEN' ? '84%' : '0%'}
                    </span>
                  </div>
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
          <div className="relative mx-auto min-w-[1040px] max-w-[1440px] py-4">
            {/* Single Sterilizer Image (Left Vessel + Wide Canvas) */}
            <img
              src={sterilizerSingleImg}
              alt={`Sterilizer Line ${activeLineUnit.id}`}
              className="pointer-events-none block h-auto w-full select-none object-contain"
            />

            {/* Left Vessel Tag Cards matching Line 1 Reference */}
            <div className="pointer-events-none absolute inset-0">
              <div className="pointer-events-auto relative h-full w-full">
                {/* Exhaust Steam Top Left */}
                <div className="absolute left-[4%] top-[2%] z-20">
                  <TagBadge
                    label={`EXHAUST STEAM ST${activeLineUnit.id}`}
                    value={activeLineUnit.exhaustSteam}
                    isLight={isLight}
                    onClick={() => toggleValve(activeLineUnit.id, 'exhaustSteam')}
                  />
                </div>

                {/* Inlet Steam 1 */}
                <div className="absolute left-[8%] top-[18%] z-20">
                  <TagBadge
                    label={`INLET STEAM 1 ST${activeLineUnit.id}`}
                    value={activeLineUnit.inletSteam1}
                    isLight={isLight}
                    onClick={() => toggleValve(activeLineUnit.id, 'inletSteam1')}
                  />
                </div>

                {/* Inlet Steam 2 */}
                <div className="absolute left-[8%] top-[37%] z-20">
                  <TagBadge
                    label={`INLET STEAM 2 ST${activeLineUnit.id}`}
                    value={`${activeLineUnit.inletSteam2Percent} %`}
                    isLight={isLight}
                  />
                </div>

                {/* Flashing */}
                <div className="absolute left-[8%] top-[54%] z-20">
                  <TagBadge
                    label={`FLASHING ST${activeLineUnit.id}`}
                    value={activeLineUnit.flashing}
                    isLight={isLight}
                    onClick={() => toggleValve(activeLineUnit.id, 'flashing')}
                  />
                </div>

                {/* Inlet Door (Center Top of Vessel) */}
                <div className="absolute left-[18%] top-[21%] z-20">
                  <TagBadge
                    label={`INLET DOOR ST${activeLineUnit.id}`}
                    value={activeLineUnit.doorIn}
                    isLight={isLight}
                  />
                </div>

                {/* Pressure (Center Mid of Vessel) */}
                <div className="absolute left-[18%] top-[34%] z-20">
                  <TagBadge
                    label={`PRESSURE ST${activeLineUnit.id}`}
                    value={`${activeLineUnit.pressure.toFixed(2)} Bar`}
                    valueColor="red"
                    isLight={isLight}
                  />
                </div>

                {/* Temperature (Center Lower of Vessel) */}
                <div className="absolute left-[18%] top-[47%] z-20">
                  <TagBadge
                    label={`TEMPERATURE ST${activeLineUnit.id}`}
                    value={`${activeLineUnit.temp.toFixed(2)} °C`}
                    valueColor="red"
                    isLight={isLight}
                  />
                </div>

                {/* Outlet Door (Right Chute) */}
                <div className="absolute left-[31%] top-[61%] z-20">
                  <TagBadge
                    label={`OUTLET DOOR ST${activeLineUnit.id}`}
                    value={activeLineUnit.doorOut}
                    isLight={isLight}
                  />
                </div>

                {/* D. Cond */}
                <div className="absolute left-[30%] top-[71%] z-20">
                  <TagBadge
                    label={`D. COND ST${activeLineUnit.id}`}
                    value="No Tag"
                    valueColor="muted"
                    isLight={isLight}
                  />
                </div>

                {/* Relief Condensate */}
                <div className="absolute left-[31%] top-[80%] z-20">
                  <TagBadge
                    label="RELIEF CONDENSA..."
                    value={activeLineUnit.reliefCondensate}
                    isLight={isLight}
                    onClick={() => toggleValve(activeLineUnit.id, 'reliefCondensate')}
                  />
                </div>

                {/* Condensate */}
                <div className="absolute left-[31%] top-[89%] z-20">
                  <TagBadge
                    label={`CONDENSATE ST${activeLineUnit.id}`}
                    value={activeLineUnit.condensate}
                    isLight={isLight}
                    onClick={() => toggleValve(activeLineUnit.id, 'condensate')}
                  />
                </div>

                {/* Right Side Control Panels: SETTING VALVE MODULATE AUTO & MANUAL */}
                <div className="absolute left-[42%] right-[3%] top-[11%] z-20 flex max-w-[520px] flex-col gap-3 xl:gap-4">
                  {/* Card 1: SETTING VALVE MODULATE AUTO */}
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
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[#20D6C5]/30 bg-[#20D6C5]/12 text-[#20D6C5] xl:h-8 xl:w-8">
                          <SlidersHorizontal className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
                        </div>
                        <div>
                          <p
                            className={cn(
                              'font-display text-[10px] font-semibold tracking-wide lg:text-xs xl:text-[13px]',
                              isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                            )}
                          >
                            SETTING VALVE MODULATE AUTO
                          </p>
                          <p className="text-[9px] text-[#7E8C98] xl:text-[10px]">
                            Closed-Loop Pressure &amp; PID Control
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border border-[#20D6C5]/35 bg-[#20D6C5]/15 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#20D6C5]">
                          AUTO
                        </span>
                        <span
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded-full border xl:h-7 xl:w-7',
                            isLight
                              ? 'border-slate-200 bg-white/80 text-slate-600'
                              : 'border-white/10 bg-white/[0.06] text-[#B9C4CE]'
                          )}
                        >
                          <MoreHorizontal className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Primary Setpoints (MIN / MAX / SET POINT) */}
                    <div className="grid grid-cols-3 gap-2 xl:gap-2.5">
                      {(
                        [
                          { label: 'MIN', value: minVal, onChange: setMinVal, unit: '%' },
                          { label: 'MAX', value: maxVal, onChange: setMaxVal, unit: '%' },
                          { label: 'SET POINT', value: setPoint, onChange: setSetPoint, unit: 'Bar' },
                        ] as const
                      ).map((item) => (
                        <div
                          key={item.label}
                          className={cn(
                            'flex flex-col justify-between rounded-xl border px-2.5 py-2 xl:px-3 xl:py-2.5',
                            isLight
                              ? 'border-slate-200/80 bg-white/75'
                              : 'border-white/[0.08] bg-white/[0.03]'
                          )}
                        >
                          <span
                            className={cn(
                              'text-[8.5px] font-semibold tracking-wider xl:text-[9.5px]',
                              isLight ? 'text-slate-600' : 'text-[#B9C4CE]'
                            )}
                          >
                            {item.label}
                          </span>
                          <div className="mt-1.5 flex items-baseline justify-between gap-1">
                            <input
                              type="text"
                              value={item.value}
                              onChange={(e) => item.onChange(e.target.value)}
                              className={cn(
                                'w-12 rounded-lg border px-1.5 py-0.5 text-center font-display text-xs font-bold focus:border-[#20D6C5] focus:outline-none xl:w-14 xl:text-sm',
                                isLight
                                  ? 'border-slate-200 bg-white text-[#0284C7]'
                                  : 'border-white/12 bg-[#0B1118]/70 text-[#20D6C5]'
                              )}
                            />
                            <span className="text-[9.5px] font-medium text-[#7E8C98] xl:text-[10.5px]">
                              {item.unit}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* PID Gain Row */}
                    <div className="mt-2 grid grid-cols-3 gap-2 xl:mt-2.5 xl:gap-2.5">
                      {(['P', 'I', 'D'] as const).map((pid) => (
                        <div
                          key={pid}
                          className={cn(
                            'flex items-center justify-between rounded-xl border px-2.5 py-1.5 xl:px-3',
                            isLight
                              ? 'border-slate-200/80 bg-white/65'
                              : 'border-white/[0.07] bg-white/[0.025]'
                          )}
                        >
                          <span
                            className={cn(
                              'text-[9.5px] font-bold xl:text-[10.5px]',
                              isLight ? 'text-slate-800' : 'text-[#E2E8F0]'
                            )}
                          >
                            {pid}
                          </span>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[9px] italic xl:text-[10px]',
                              isLight
                                ? 'bg-slate-100 text-slate-400'
                                : 'bg-white/[0.04] text-[#7E8C98]'
                            )}
                          >
                            No Tag
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card 2: SETTING VALVE MODULATE MANUAL */}
                  <div
                    className={cn(
                      'relative overflow-hidden rounded-xl border p-3.5 backdrop-blur-md transition-all duration-300 lg:p-4 xl:rounded-2xl xl:p-5',
                      isLight
                        ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                        : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                    )}
                  >
                    <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/60" />
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[#20D6C5]/30 bg-[#20D6C5]/12 text-[#20D6C5] xl:h-8 xl:w-8">
                          <Wrench className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
                        </div>
                        <div>
                          <p
                            className={cn(
                              'font-display text-[10px] font-semibold tracking-wide lg:text-xs xl:text-[13px]',
                              isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                            )}
                          >
                            SETTING VALVE MODULATE MANUAL
                          </p>
                          <p className="text-[9px] text-[#7E8C98] xl:text-[10px]">
                            Direct Valve Position Override
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider',
                            isLight
                              ? 'border-slate-300 bg-slate-100 text-slate-600'
                              : 'border-white/15 bg-white/[0.06] text-[#B9C4CE]'
                          )}
                        >
                          MANUAL
                        </span>
                        <span
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded-full border xl:h-7 xl:w-7',
                            isLight
                              ? 'border-slate-200 bg-white/80 text-slate-600'
                              : 'border-white/10 bg-white/[0.06] text-[#B9C4CE]'
                          )}
                        >
                          <MoreHorizontal className="h-3 w-3 xl:h-3.5 xl:w-3.5" />
                        </span>
                      </div>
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
                          SET VALUE
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={manualValue}
                            onChange={(e) => setManualValue(e.target.value)}
                            className={cn(
                              'w-16 rounded-lg border px-2 py-0.5 text-center font-display text-xs font-bold focus:border-[#20D6C5] focus:outline-none xl:w-20 xl:py-1 xl:text-sm',
                              isLight
                                ? 'border-slate-200 bg-white text-[#0284C7]'
                                : 'border-white/12 bg-[#0B1118]/70 text-[#20D6C5]'
                            )}
                          />
                          <span className="text-[10px] font-medium text-[#7E8C98] xl:text-xs">
                            %
                          </span>
                        </div>
                      </div>

                      {/* Valve Opening Progress Bar */}
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#36A9B5] to-[#20D6C5] transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.max(0, Number(manualValue) || 0))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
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
        <div className="relative mx-auto min-w-[1180px] max-w-[1440px] pt-28 pb-6">
          {/* Top-Left Supply Pressures (BPV & Boiler) */}
          <div className="absolute left-1 top-[19%] z-20 flex flex-col gap-1.5">
            <TagBadge label="BPV PRESSURE" value="2.16 Bar" valueColor="red" isLight={isLight} />
            <TagBadge
              label="BOILER PRESSURE"
              value="23.38 Bar"
              valueColor="red"
              isLight={isLight}
            />
          </div>

          {/* 4 Sterilizer Background Image */}
          <img
            src={sterilizersImg}
            alt="Sterilizer Station 1 to 4"
            className="pointer-events-none block h-auto w-full select-none object-contain"
          />

          {/* Overlaid Interactive Tags & Summary Cards per Sterilizer */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-4">
            {units.map((unit) => (
              <div key={unit.id} className="pointer-events-auto relative h-full">
                {/* Top Summary Telemetry Card (Modern Glass HUD) */}
                <div
                  className={cn(
                    'absolute right-2 top-2 z-20 w-[124px] overflow-hidden rounded-xl border backdrop-blur-md transition-all sm:w-[132px] lg:w-[142px] xl:w-[152px] xl:rounded-2xl',
                    isLight
                      ? 'border-slate-200/90 bg-white/92 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]'
                      : 'border-white/12 bg-[#0E1722]/88 shadow-[0_16px_32px_-8px_rgba(0,0,0,0.65)]'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between gap-1 border-b px-2 py-1 xl:px-2.5 xl:py-1.5',
                      isLight
                        ? 'border-slate-200/80 bg-gradient-to-r from-[#20D6C5]/15 to-transparent'
                        : 'border-white/10 bg-gradient-to-r from-[#20D6C5]/20 to-transparent'
                    )}
                  >
                    <span
                      className={cn(
                        'whitespace-nowrap font-display text-[8px] font-bold tracking-wide sm:text-[8.5px] xl:text-[10px]',
                        isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                      )}
                    >
                      {unit.name}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-1.5 py-[1px] text-[6.5px] font-bold tracking-wide xl:py-0.5 xl:text-[7.5px]',
                        unit.status === 'RUN' &&
                          'bg-[#36D17C]/20 text-[#36D17C] ring-1 ring-[#36D17C]/40',
                        unit.status === 'EMERGENCY' &&
                          'bg-[#FF653F]/20 text-[#FF653F] ring-1 ring-[#FF653F]/40',
                        unit.status === 'STOP' &&
                          (isLight
                            ? 'bg-slate-200/80 text-slate-600'
                            : 'bg-white/10 text-[#B9C4CE]')
                      )}
                    >
                      {unit.status}
                    </span>
                  </div>
                  <div
                    className={cn(
                      'divide-y px-1.5 py-0.5 text-[7.5px] tabular-nums sm:text-[8px] xl:px-2.5 xl:py-1 xl:text-[9px]',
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
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                        )}
                      >
                        {unit.recipe}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        ACTUAL STEP
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                        )}
                      >
                        {unit.actualStep}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        TOTAL TIME
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                        )}
                      >
                        {unit.totalTime}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        DOOR (IN)
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        {unit.doorIn}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        DOOR (OUT)
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                        )}
                      >
                        {unit.doorOut}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>
                        PRESSURE
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                        )}
                      >
                        {unit.pressure.toFixed(2)} Bar
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className={isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'}>TEMP</span>
                      <span
                        className={cn(
                          'font-semibold',
                          isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
                        )}
                      >
                        {unit.temp.toFixed(2)} °C
                      </span>
                    </div>
                  </div>
                </div>

                {/* Exhaust Steam Tag (Top Left of Vessel, clear of BPV/Boiler) */}
                <div className="absolute left-[22%] top-[10%] z-20">
                  <TagBadge
                    label={`EXHAUST STEAM ST${unit.id}`}
                    value={unit.exhaustSteam}
                    isLight={isLight}
                    onClick={() => toggleValve(unit.id, 'exhaustSteam')}
                  />
                </div>

                {/* Inlet Door Tag (Top Center of Vessel) */}
                <div className="absolute left-[38%] top-[29%] z-20">
                  <TagBadge label={`INLET DOOR ST${unit.id}`} value={unit.doorIn} isLight={isLight} />
                </div>

                {/* Inlet Steam 1 (Upper Left Pipe) */}
                <div className="absolute left-[8%] top-[33%] z-20">
                  <TagBadge
                    label={`INLET STEAM 1 ST${unit.id}`}
                    value={unit.inletSteam1}
                    isLight={isLight}
                    onClick={() => toggleValve(unit.id, 'inletSteam1')}
                  />
                </div>

                {/* Inlet Steam 2 (Mid Left Pipe) */}
                <div className="absolute left-[8%] top-[47%] z-20">
                  <TagBadge
                    label={`INLET STEAM 2 ST${unit.id}`}
                    value={`${unit.inletSteam2Percent} %`}
                    isLight={isLight}
                  />
                </div>

                {/* Flashing (Lower Left Pipe) */}
                <div className="absolute left-[8%] top-[61%] z-20">
                  <TagBadge
                    label={`FLASHING ST${unit.id}`}
                    value={unit.flashing}
                    isLight={isLight}
                    onClick={() => toggleValve(unit.id, 'flashing')}
                  />
                </div>

                {/* Pressure inside Vessel */}
                <div className="absolute left-[36%] top-[43%] z-20">
                  <TagBadge
                    label={`PRESSURE ${unit.id}`}
                    value={`${unit.pressure.toFixed(2)} Bar`}
                    valueColor="red"
                    isLight={isLight}
                  />
                </div>

                {/* Temperature inside Vessel */}
                <div className="absolute left-[36%] top-[55%] z-20">
                  <TagBadge
                    label={`TEMPERATURE ${unit.id}`}
                    value={`${unit.temp.toFixed(2)} °C`}
                    valueColor="red"
                    isLight={isLight}
                  />
                </div>

                {/* Outlet Door (Right Chute) */}
                <div className="absolute right-[4%] top-[60%] z-20">
                  <TagBadge label={`OUTLET DOOR ST${unit.id}`} value={unit.doorOut} isLight={isLight} />
                </div>

                {/* Bottom Right Condensate Tags */}
                <div className="absolute bottom-[16%] right-[4%] z-20">
                  <TagBadge
                    label={`D. COND ST${unit.id}`}
                    value="No Tag"
                    valueColor="muted"
                    isLight={isLight}
                  />
                </div>
                <div className="absolute bottom-[8%] right-[4%] z-20">
                  <TagBadge
                    label="RELIEF CONDENSA..."
                    value={unit.reliefCondensate}
                    isLight={isLight}
                    onClick={() => toggleValve(unit.id, 'reliefCondensate')}
                  />
                </div>
                <div className="absolute bottom-[1%] right-[4%] z-20">
                  <TagBadge
                    label={`CONDENSATE ST${unit.id}`}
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
      )}
    </motion.div>
  )
}
