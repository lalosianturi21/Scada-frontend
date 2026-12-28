import { Move, Rotate3d, RotateCcw } from 'lucide-react'
import { cn } from '@/utils/cn'

export function ViewportControlBar({
  orbitEnabled,
  onToggleOrbit,
  onResetView,
  isLight,
}: {
  orbitEnabled: boolean
  onToggleOrbit: () => void
  onResetView: () => void
  isLight: boolean
}) {
  const btnCls = cn(
    'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold backdrop-blur-md transition-colors',
    isLight
      ? 'border-slate-200 bg-white/85 text-slate-700 hover:bg-white'
      : 'border-white/15 bg-[#0E1722]/80 text-[#B9C4CE] hover:border-white/30'
  )

  return (
    <div className="absolute right-2.5 top-2.5 z-30 flex items-center gap-1.5">
      <button
        type="button"
        onClick={onToggleOrbit}
        className={cn(
          btnCls,
          orbitEnabled &&
            (isLight
              ? 'border-sky-400 bg-sky-50 text-sky-700'
              : 'border-[#20D6C5]/60 bg-[#20D6C5]/15 text-[#20D6C5]')
        )}
        title={orbitEnabled ? 'Switch to Scroll mode' : 'Enable 3D Rotate'}
      >
        {orbitEnabled ? <Rotate3d className="h-3 w-3" /> : <Move className="h-3 w-3" />}
        {orbitEnabled ? '3D Rotate' : 'Scroll'}
      </button>

      <button
        type="button"
        onClick={onResetView}
        className={btnCls}
        title="Reset 3D camera"
      >
        <RotateCcw className="h-3 w-3" />
        Reset
      </button>
    </div>
  )
}
