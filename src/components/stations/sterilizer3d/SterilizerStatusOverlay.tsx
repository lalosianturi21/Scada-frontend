import { cn } from '@/utils/cn'
import { STATUS_VISUALS, type Sterilizer3DUnitData } from './types'

export interface PipeTagBadgeProps {
  label: string
  value: string
  valueColor?: 'default' | 'red' | 'green' | 'muted'
  isLight?: boolean
  onClick?: () => void
  className?: string
}

/**
 * Original SAMOPI TagBadge card matching the Sterilizer Overview & BPV style.
 */
export function PipeTagBadge({
  label,
  value,
  valueColor = 'default',
  isLight = false,
  onClick,
  className,
}: PipeTagBadgeProps) {
  const isOpen = value === 'OPEN'
  const isClose = value === 'CLOSE'

  const dotColor =
    valueColor === 'red'
      ? 'bg-[#FF653F]'
      : isOpen || valueColor === 'green'
        ? 'bg-[#36D17C]'
        : isClose || valueColor === 'muted'
          ? 'bg-[#64748B]'
          : 'bg-[#20D6C5]'

  const barColor =
    valueColor === 'red'
      ? 'bg-[#FF653F]/75'
      : isOpen || valueColor === 'green'
        ? 'bg-[#36D17C]/75'
        : isClose || valueColor === 'muted'
          ? 'bg-[#64748B]/40'
          : 'bg-[#20D6C5]/60'

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={cn(
        'relative w-[78px] overflow-hidden rounded-lg border px-1.5 py-1 backdrop-blur-md select-none transition-all sm:w-[86px] xl:w-[94px] xl:rounded-xl',
        onClick && 'pointer-events-auto cursor-pointer hover:scale-[1.04]',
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
            'truncate text-[5.5px] font-semibold uppercase tracking-wider sm:text-[6px] xl:text-[6.5px]',
            isLight ? 'text-slate-900' : 'text-[#E2E8F0]'
          )}
        >
          {label}
        </span>
        <span className={cn('h-1 w-1 shrink-0 rounded-full xl:h-1.5 xl:w-1.5', dotColor)} />
      </div>
      <div
        className={cn(
          'mt-0.5 font-display text-[8px] font-bold tabular-nums xl:text-[9.5px]',
          valueColor === 'red'
            ? isLight
              ? 'text-[#E11D48]'
              : 'text-[#FF653F]'
            : isOpen || valueColor === 'green'
              ? isLight
                ? 'text-[#16A34A]'
                : 'text-[#36D17C]'
              : isClose
                ? isLight
                  ? 'text-slate-900'
                  : 'text-[#F4F7FA]'
                : valueColor === 'muted'
                  ? isLight
                    ? 'text-slate-400'
                    : 'text-[#7E8C98]'
                  : isLight
                    ? 'text-slate-900'
                    : 'text-[#F4F7FA]'
        )}
      >
        {value}
      </div>
    </div>
  )
}

export interface SterilizerSummaryCardProps {
  unit: Sterilizer3DUnitData
  x: number
  y: number
  uiScale: number
  isSelected: boolean
  isLight: boolean
  onSelect: () => void
  onToggleDoor: (door: 'doorIn' | 'doorOut') => void
}

/**
 * Clean, data-driven summary card anchored above each 3D sterilizer unit.
 */
export function SterilizerSummaryCard({
  unit,
  x,
  y,
  uiScale,
  isSelected,
  isLight,
  onSelect,
  onToggleDoor,
}: SterilizerSummaryCardProps) {
  const info = STATUS_VISUALS[unit.status]
  const labelCls = isLight ? 'font-semibold text-slate-900' : 'font-semibold text-[#E2E8F0]'
  const accentValCls = cn('font-semibold', isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')

  const infoRows = [
    { label: 'RECIPE', value: unit.recipe, cls: accentValCls },
    { label: 'ACTUAL STEP', value: unit.actualStep, cls: accentValCls },
    { label: 'TOTAL TIME', value: unit.totalTime, cls: accentValCls },
  ]

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect()
      }}
      style={{
        left: `${x}px`,
        top: `${Math.max(12, y)}px`,
        transform: `translate(-50%, -100%) scale(${uiScale})`,
        transformOrigin: 'bottom center',
      }}
      className={cn(
        'pointer-events-auto absolute z-20 w-[192px] cursor-pointer overflow-hidden rounded-xl border text-left backdrop-blur-md transition-all xl:w-[206px]',
        isLight
          ? 'border-slate-200/90 bg-white/92 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.10)]'
          : 'border-white/12 bg-[#0E1722]/88 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]',
        isSelected &&
          (isLight
            ? 'ring-1 ring-sky-400 border-sky-400'
            : 'ring-1 ring-[#20D6C5]/70 border-[#20D6C5]/50')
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
            isLight ? info.badgeClassLight : info.badgeClassDark
          )}
        >
          <span className={cn('h-1 w-1 rounded-full', info.dotClass)} />
          {unit.statusLabel}
        </span>
      </div>

      <div
        className={cn(
          'divide-y px-2.5 py-1 text-[8px] tabular-nums xl:text-[9px]',
          isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
        )}
      >
        <div className="flex justify-between py-0.5">
          <span className={labelCls}>STATUS</span>
          <span
            className={cn(
              'font-bold',
              unit.status === 'running' && (isLight ? 'text-[#16A34A]' : 'text-[#36D17C]'),
              unit.status === 'alarm' && (isLight ? 'text-[#E11D48]' : 'text-[#FF653F]'),
              unit.status === 'idle' && (isLight ? 'text-slate-900' : 'text-[#F4F7FA]')
            )}
          >
            {unit.statusLabel}
          </span>
        </div>

        {infoRows.map((r) => (
          <div key={r.label} className="flex justify-between py-0.5">
            <span className={labelCls}>{r.label}</span>
            <span className={r.cls}>{r.value}</span>
          </div>
        ))}

        <div className="flex w-full items-center justify-between py-0.5">
          <span className={labelCls}>DOOR (IN / OUT)</span>
          <div className="flex items-center gap-1 font-semibold">
            {(['doorIn', 'doorOut'] as const).map((doorKey, idx) => (
              <span key={doorKey} className="inline-flex items-center gap-1">
                {idx === 1 && <span className="opacity-50">/</span>}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleDoor(doorKey)
                  }}
                  className={cn(
                    'rounded px-1 transition-colors hover:bg-white/10',
                    unit[doorKey] === 'OPEN'
                      ? 'text-[#36D17C]'
                      : isLight
                        ? 'text-slate-900'
                        : 'text-[#F4F7FA]'
                  )}
                >
                  {unit[doorKey]}
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-between py-0.5">
          <span className={labelCls}>PRESSURE / TEMP</span>
          <span className={accentValCls}>
            {unit.pressureBar.toFixed(2)} Bar · {unit.temperatureC.toFixed(1)}°C
          </span>
        </div>
      </div>
    </div>
  )
}
