import { cn } from '@/utils/cn'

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
