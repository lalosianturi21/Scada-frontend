import { Clock, Cpu, Gauge, ShieldAlert } from 'lucide-react'
import type { EquipmentStatus } from '@/types/scada'

interface EquipmentVesselSvgProps {
  status: EquipmentStatus
  operatingLoad: number
  stateLabel?: 'EMPTY' | 'PENDING' | 'CLOSED'
  badgeCount?: number
  id: string
}

const STATUS_COLORS: Record<EquipmentStatus, { fillTop: string; fillBottom: string; glow: string }> = {
  normal: {
    fillTop: '#36D17C',
    fillBottom: '#135E37',
    glow: 'rgba(54, 209, 124, 0.45)',
  },
  warning: {
    fillTop: '#FFAD32',
    fillBottom: '#8C4E08',
    glow: 'rgba(255, 173, 50, 0.45)',
  },
  critical: {
    fillTop: '#FF653F',
    fillBottom: '#78210E',
    glow: 'rgba(255, 101, 63, 0.55)',
  },
  offline: {
    fillTop: '#6C7883',
    fillBottom: '#2B333B',
    glow: 'rgba(137, 148, 158, 0.25)',
  },
}

export function EquipmentVesselSvg({
  status,
  operatingLoad,
  stateLabel,
  badgeCount,
  id,
}: EquipmentVesselSvgProps) {
  const palette = STATUS_COLORS[status]
  const clampedLoad = Math.max(0, Math.min(100, operatingLoad))
  // Tank body y ranges from 20 to 108 (height = 88)
  const bodyTop = 20
  const bodyHeight = 88
  const fillHeight = stateLabel === 'EMPTY' ? 0 : (clampedLoad / 100) * bodyHeight
  const fillY = bodyTop + bodyHeight - fillHeight
  const clipId = `vessel-clip-${id.replace(/[^a-zA-Z0-9]/g, '')}`
  const gradId = `vessel-grad-${id.replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <div className="relative mx-auto flex h-32 w-24 items-center justify-center">
      <svg viewBox="0 0 96 124" className="h-full w-full">
        <defs>
          <clipPath id={clipId}>
            <rect x="16" y="16" width="64" height="94" rx="10" />
          </clipPath>

          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0E151C" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#2A3744" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#16202A" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#090E14" stopOpacity="0.98" />
          </linearGradient>

          <linearGradient id={`${gradId}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.fillTop} stopOpacity="0.95" />
            <stop offset="100%" stopColor={palette.fillBottom} stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Cylinder Base Body */}
        <rect
          x="16"
          y="16"
          width="64"
          height="94"
          rx="10"
          fill={`url(#${gradId})`}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />

        {/* Dynamic Fluid / Load Fill */}
        <g clipPath={`url(#${clipId})`}>
          {fillHeight > 0 && (
            <>
              <rect
                x="16"
                y={fillY}
                width="64"
                height={fillHeight + 4}
                fill={`url(#${gradId}-fill)`}
              />
              {/* Specular highlight on fluid */}
              <rect
                x="24"
                y={fillY}
                width="10"
                height={fillHeight + 4}
                fill="rgba(255,255,255,0.16)"
              />
              {/* Top meniscus glow */}
              <ellipse
                cx="48"
                cy={fillY}
                rx="32"
                ry="4"
                fill={palette.fillTop}
                opacity="0.75"
              />
            </>
          )}

          {/* Ribbed metallic drum rings */}
          <line x1="16" y1="42" x2="80" y2="42" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
          <line x1="16" y1="78" x2="80" y2="78" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
        </g>

        {/* Top Metallic Rim */}
        <ellipse
          cx="48"
          cy="17"
          rx="32"
          ry="5.5"
          fill="#222D38"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
        />
        <ellipse cx="48" cy="17" rx="22" ry="2.8" fill="#0B1118" opacity="0.8" />
      </svg>

      {/* Center Status/Icon Overlay */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        {badgeCount !== undefined ? (
          <div className="mb-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#F4F7FA] text-[10px] font-bold text-[#0B1118] shadow">
            {badgeCount}
          </div>
        ) : null}

        {/* Percentage or State Pill */}
        {stateLabel ? (
          <span className="mt-8 rounded-full border border-white/15 bg-[#0B1118]/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F4F7FA] shadow-md">
            {stateLabel}
          </span>
        ) : (
          <span
            className="mb-3 rounded-full bg-[#F4F7FA] px-2.5 py-0.5 text-[11px] font-bold text-[#0B1118] shadow-lg"
            style={{ boxShadow: `0 0 14px ${palette.glow}` }}
          >
            {clampedLoad}%
          </span>
        )}

        {/* Center Crisp Icon */}
        <div className="mt-1 text-white/75">
          {stateLabel === 'PENDING' ? (
            <Clock className="h-4 w-4" strokeWidth={1.8} />
          ) : stateLabel === 'CLOSED' ? (
            <ShieldAlert className="h-4 w-4" strokeWidth={1.8} />
          ) : status === 'offline' ? (
            <Gauge className="h-4 w-4 text-white/45" strokeWidth={1.8} />
          ) : (
            <Cpu className="h-4 w-4" strokeWidth={1.8} />
          )}
        </div>
      </div>
    </div>
  )
}
