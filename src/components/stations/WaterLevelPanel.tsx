import { useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import waterDrumImg from '@/assets/water-level-drum.png'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

function DrumTag({
  label,
  value,
  isLight,
  accent = 'cyan',
  className,
}: {
  label: string
  value: string
  isLight: boolean
  accent?: 'cyan' | 'green' | 'amber'
  className?: string
}) {
  const barColor =
    accent === 'green'
      ? 'bg-[#36D17C]/80'
      : accent === 'amber'
        ? 'bg-[#FFAD32]/80'
        : 'bg-[#20D6C5]/70'

  const dotColor =
    accent === 'green' ? 'bg-[#36D17C]' : accent === 'amber' ? 'bg-[#FFAD32]' : 'bg-[#20D6C5]'

  return (
    <div
      className={cn(
        'relative w-[82px] overflow-hidden rounded-lg border px-1.5 py-1 backdrop-blur-md select-none sm:w-[90px] xl:w-[100px] xl:rounded-xl',
        isLight
          ? 'border-slate-200/90 bg-white/92 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)]'
          : 'border-white/12 bg-[#0E1722]/88 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]',
        className
      )}
    >
      <span className={cn('absolute inset-x-1.5 top-0 h-[1.5px] rounded-full', barColor)} />
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'truncate text-[6px] font-semibold uppercase tracking-wider sm:text-[6.5px] xl:text-[7.5px]',
            isLight ? 'text-slate-900' : 'text-[#E2E8F0]'
          )}
        >
          {label}
        </span>
        <span className={cn('h-1 w-1 shrink-0 rounded-full xl:h-1.5 xl:w-1.5', dotColor)} />
      </div>
      <div
        className={cn(
          'mt-0.5 font-display text-[9px] font-bold tabular-nums xl:text-[10.5px]',
          isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]'
        )}
      >
        {value}
      </div>
    </div>
  )
}

export function WaterLevelPanel() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  const [levelSp, setLevelSp] = useState('50')
  const [levelManualScale, setLevelManualScale] = useState(32)
  const [levelAuto, setLevelAuto] = useState(true)

  const [flowSp, setFlowSp] = useState('30')
  const [flowAuto, setFlowAuto] = useState(true)

  const [muted, setMuted] = useState(false)

  const controlCardClass = cn(
    'relative overflow-hidden rounded-xl border p-3 backdrop-blur-md xl:p-3.5',
    isLight
      ? 'border-slate-200/90 bg-white/92 shadow-[0_10px_24px_-6px_rgba(15,23,42,0.10)]'
      : 'border-white/12 bg-[#0E1722]/88 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.6)]'
  )

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_264px]">
      {/* Left: Steam Drum & Feedwater Mimic */}
      <div
        className={cn(
          'overflow-x-auto rounded-2xl border p-3 transition-colors',
          isLight
            ? 'border-slate-200/80 bg-slate-100/75'
            : 'border-white/10 bg-[#0B1118]/45'
        )}
      >
        <div className="relative mx-auto min-w-[580px] max-w-[820px] pt-2 pb-2">
          <img
            src={waterDrumImg}
            alt="Steam Drum Water Level & Feedwater Control"
            className="pointer-events-none block h-auto w-full select-none object-contain"
          />

          <div className="pointer-events-none absolute inset-0">
            <div className="pointer-events-auto relative h-full w-full">
              {/* Top Drum Tags */}
              <DrumTag
                label="DRUM LEVEL"
                value="53.32 %"
                isLight={isLight}
                accent="green"
                className="absolute left-[18%] top-[4%] z-20"
              />
              <DrumTag
                label="STEAM TEMP"
                value="250.8 °C"
                isLight={isLight}
                accent="amber"
                className="absolute left-[34%] top-[4%] z-20"
              />
              <DrumTag
                label="STEAM PRESS"
                value="20.2 Bar"
                isLight={isLight}
                accent="cyan"
                className="absolute left-[50%] top-[4%] z-20"
              />
              <DrumTag
                label="STEAM FLOW"
                value="19.4 T/H"
                isLight={isLight}
                accent="cyan"
                className="absolute left-[66%] top-[4%] z-20"
              />

              {/* Left Inlet: Feedwater Control Valve & Flow */}
              <DrumTag
                label="CONTROL VALVE"
                value={`${levelManualScale} %`}
                isLight={isLight}
                accent="green"
                className="absolute left-[2%] top-[34%] z-20"
              />
              <DrumTag
                label="WATER FLOW"
                value="30.0 T/H"
                isLight={isLight}
                accent="cyan"
                className="absolute left-[2%] top-[52%] z-20"
              />

              {/* Drum Transmitter */}
              <DrumTag
                label="LEVEL TRANSMITTER"
                value="53.32 %"
                isLight={isLight}
                accent="green"
                className="absolute left-[49%] top-[35%] z-20 w-[104px] sm:w-[112px] xl:w-[122px]"
              />

              {/* Right Assembly: TDS Sensor, Blowdown Valve & Controller */}
              <DrumTag
                label="TDS SENSOR"
                value="420 ppm"
                isLight={isLight}
                accent="amber"
                className="absolute left-[61%] top-[32%] z-20"
              />
              <DrumTag
                label="BLOWDOWN VALVE"
                value="18 %"
                isLight={isLight}
                accent="cyan"
                className="absolute left-[75%] top-[32%] z-20 w-[98px] sm:w-[106px] xl:w-[116px]"
              />
              <DrumTag
                label="TDS CONTROLLER"
                value="AUTO"
                isLight={isLight}
                accent="green"
                className="absolute right-[2%] top-[52%] z-20 w-[96px] sm:w-[104px] xl:w-[114px]"
              />

              {/* Mute Alarm Pill */}
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className={cn(
                  'absolute bottom-[2%] left-[46%] z-20 flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold tracking-wider transition-colors',
                  muted
                    ? 'border-[#FF653F]/50 bg-[#FF653F]/15 text-[#FF653F]'
                    : isLight
                      ? 'border-slate-300 bg-white/90 text-slate-700 hover:border-[#20D6C5]'
                      : 'border-white/15 bg-[#0E1722]/90 text-[#F4F7FA] hover:border-[#20D6C5]'
                )}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#20D6C5]" />}
                {muted ? 'MUTED' : 'MUTE'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: FEED WATER CONTROL Panel */}
      <div className="flex flex-col gap-2.5">
        <div
          className={cn(
            'rounded-xl border px-3 py-2',
            isLight
              ? 'border-slate-200/90 bg-white/90 text-slate-900'
              : 'border-white/12 bg-[#0E1722]/85 text-[#F4F7FA]'
          )}
        >
          <p className="font-display text-[11px] font-bold tracking-wider text-[#20D6C5]">
            FEED WATER CONTROL
          </p>
        </div>

        {/* LEVEL CONTROL Card */}
        <div className={controlCardClass}>
          <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#36D17C]/80" />
          <div className="mb-2 flex items-center justify-between">
            <span
              className={cn(
                'font-display text-[11px] font-bold tracking-wider',
                isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
              )}
            >
              LEVEL CONTROL
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#36D17C]" />
          </div>

          <div className={cn('divide-y text-[11px]', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            <div className="flex items-center justify-between py-1.5">
              <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>PROCESS VALUE</span>
              <span className={cn('font-display text-sm font-bold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                53.3 <span className="text-[9.5px] font-normal text-[#7E8C98]">PV</span>
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>SET POINT</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={levelSp}
                  onChange={(e) => setLevelSp(e.target.value)}
                  className={cn(
                    'w-14 rounded-lg border px-2 py-0.5 text-right font-mono text-[11px] font-bold focus:border-[#20D6C5] focus:outline-none',
                    isLight
                      ? 'border-slate-200 bg-white text-[#0284C7]'
                      : 'border-white/12 bg-black/25 text-[#36D17C]'
                  )}
                />
                <span className="text-[9.5px] text-[#7E8C98]">SP</span>
              </div>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>OUTPUT LEVEL</span>
              <span className="font-mono font-bold text-[#20D6C5]">
                {levelManualScale}% <span className="text-[9.5px] font-normal text-[#7E8C98]">MV</span>
              </span>
            </div>

            <div className="py-2">
              <div className="mb-1 flex items-center justify-between text-[9.5px]">
                <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>MANUAL SCALE</span>
                <span className="font-mono font-bold text-[#20D6C5]">{levelManualScale}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={levelManualScale}
                onChange={(e) => setLevelManualScale(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#20D6C5]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLevelAuto((v) => !v)}
            className={cn(
              'mt-1.5 w-full rounded-lg py-1.5 text-[10px] font-bold tracking-wider transition-colors',
              levelAuto
                ? 'bg-[#20D6C5] text-[#0B1118]'
                : isLight
                  ? 'bg-slate-200 text-slate-800'
                  : 'bg-white/10 text-[#F4F7FA]'
            )}
          >
            MODE: {levelAuto ? 'AUTO' : 'MANUAL'}
          </button>
        </div>

        {/* FLOW CONTROL Card */}
        <div className={controlCardClass}>
          <span className="absolute inset-x-4 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/70" />
          <div className="mb-2 flex items-center justify-between">
            <span
              className={cn(
                'font-display text-[11px] font-bold tracking-wider',
                isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
              )}
            >
              FLOW CONTROL
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#20D6C5]" />
          </div>

          <div className={cn('divide-y text-[11px]', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            <div className="flex items-center justify-between py-1.5">
              <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>PROCESS VALUE</span>
              <span className={cn('font-display text-sm font-bold', isLight ? 'text-slate-900' : 'text-[#F4F7FA]')}>
                30.0 <span className="text-[9.5px] font-normal text-[#7E8C98]">PV</span>
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>SET POINT</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={flowSp}
                  onChange={(e) => setFlowSp(e.target.value)}
                  className={cn(
                    'w-14 rounded-lg border px-2 py-0.5 text-right font-mono text-[11px] font-bold focus:border-[#20D6C5] focus:outline-none',
                    isLight
                      ? 'border-slate-200 bg-white text-[#0284C7]'
                      : 'border-white/12 bg-black/25 text-[#36D17C]'
                  )}
                />
                <span className="text-[9.5px] text-[#7E8C98]">SP</span>
              </div>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className={isLight ? 'text-slate-600' : 'text-[#B9C4CE]'}>OUTPUT LEVEL</span>
              <span className="font-mono font-bold text-[#20D6C5]">
                45% <span className="text-[9.5px] font-normal text-[#7E8C98]">MV</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlowAuto((v) => !v)}
            className={cn(
              'mt-1.5 w-full rounded-lg py-1.5 text-[10px] font-bold tracking-wider transition-colors',
              flowAuto
                ? 'bg-[#20D6C5] text-[#0B1118]'
                : isLight
                  ? 'bg-slate-200 text-slate-800'
                  : 'bg-white/10 text-[#F4F7FA]'
            )}
          >
            MODE: {flowAuto ? 'AUTO' : 'MANUAL'}
          </button>
        </div>
      </div>
    </div>
  )
}
