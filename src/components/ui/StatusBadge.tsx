import { cn } from '@/utils/cn'
import type { AlarmSeverity, EquipmentStatus } from '@/types/scada'

interface StatusBadgeProps {
  status: EquipmentStatus | AlarmSeverity
  label?: string
  pulse?: boolean
  className?: string
}

const STATUS_STYLES: Record<EquipmentStatus | AlarmSeverity, string> = {
  normal: 'bg-[#36D17C]/15 text-[#36D17C] border-[#36D17C]/30',
  warning: 'bg-[#FFAD32]/15 text-[#FFAD32] border-[#FFAD32]/30',
  high: 'bg-[#FFAD32]/15 text-[#FFAD32] border-[#FFAD32]/30',
  medium: 'bg-[#FFAD32]/15 text-[#FFAD32] border-[#FFAD32]/30',
  critical: 'bg-[#FF653F]/20 text-[#FF653F] border-[#FF653F]/40 shadow-[0_0_12px_rgba(255,101,63,0.25)]',
  offline: 'bg-[#89949E]/15 text-[#89949E] border-[#89949E]/30',
  low: 'bg-[#20D6C5]/15 text-[#20D6C5] border-[#20D6C5]/30',
  info: 'bg-[#36A9B5]/15 text-[#B9C4CE] border-[#36A9B5]/30',
}

const DOT_STYLES: Record<EquipmentStatus | AlarmSeverity, string> = {
  normal: 'bg-[#36D17C]',
  warning: 'bg-[#FFAD32]',
  high: 'bg-[#FFAD32]',
  medium: 'bg-[#FFAD32]',
  critical: 'bg-[#FF653F]',
  offline: 'bg-[#89949E]',
  low: 'bg-[#20D6C5]',
  info: 'bg-[#36A9B5]',
}

export function StatusBadge({ status, label, pulse = false, className }: StatusBadgeProps) {
  const displayLabel = label ?? status.charAt(0).toUpperCase() + status.slice(1)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase',
        STATUS_STYLES[status],
        className
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse && status !== 'offline' && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              DOT_STYLES[status]
            )}
          />
        )}
        <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', DOT_STYLES[status])} />
      </span>
      {displayLabel}
    </span>
  )
}
