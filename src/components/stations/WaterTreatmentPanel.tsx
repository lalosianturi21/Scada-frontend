import waterTreatmentImg from '@/assets/water-treatment.webp'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

interface WtRow {
  label: string
  value: string
  tone?: 'cyan' | 'green' | 'amber'
}

function WtCard({
  title,
  rows,
  isLight,
  accent = 'cyan',
  className,
}: {
  title: string
  rows: WtRow[]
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
        'relative overflow-hidden rounded-lg border px-1.5 py-1 backdrop-blur-md select-none transition-all xl:rounded-xl xl:px-2 xl:py-1.5',
        isLight
          ? 'border-slate-200/90 bg-white/90 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)]'
          : 'border-white/12 bg-[#0E1722]/85 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]',
        className
      )}
    >
      <span className={cn('absolute inset-x-1.5 top-0 h-[1.5px] rounded-full', barColor)} />

      <div className="mb-0.5 flex items-center justify-between gap-1">
        <span
          className={cn(
            'truncate text-[6px] font-semibold uppercase tracking-wider sm:text-[6.5px] xl:text-[7.5px]',
            isLight ? 'text-slate-900' : 'text-[#E2E8F0]'
          )}
        >
          {title}
        </span>
        <span className={cn('h-1 w-1 shrink-0 rounded-full xl:h-1.5 xl:w-1.5', dotColor)} />
      </div>

      <div
        className={cn(
          'divide-y text-[6.5px] tabular-nums sm:text-[7px] xl:text-[8.5px]',
          isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]'
        )}
      >
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-1.5 py-[1.5px]">
            <span
              className={cn(
                'truncate font-semibold',
                isLight ? 'text-slate-700' : 'text-[#B9C4CE]'
              )}
            >
              {row.label}
            </span>
            <span
              className={cn(
                'shrink-0 font-mono font-bold',
                row.tone === 'green' && (isLight ? 'text-[#16A34A]' : 'text-[#36D17C]'),
                row.tone === 'amber' && (isLight ? 'text-[#D97706]' : 'text-[#FFAD32]'),
                (!row.tone || row.tone === 'cyan') &&
                  (isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')
              )}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function WaterTreatmentPanel() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-2xl border p-3 transition-colors',
        isLight
          ? 'border-slate-200/80 bg-slate-100/75'
          : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="relative mx-auto min-w-[880px] max-w-[1140px] pt-6 pb-8">
        <img
          src={waterTreatmentImg}
          alt="Boiler Water Treatment Plant P&ID"
          className="pointer-events-none block h-auto w-full select-none object-contain"
        />

        <div className="pointer-events-none absolute inset-0">
          <div className="pointer-events-auto relative h-full w-full">
            {/* Top-Left Summary Cards */}
            <WtCard
              title="WATER QUALITY"
              isLight={isLight}
              accent="green"
              className="absolute left-[1%] top-[2%] z-20 w-[122px] xl:w-[140px]"
              rows={[
                { label: 'FW LEVEL', value: '80 %', tone: 'green' },
                { label: 'FW TDS', value: '45 ppm' },
                { label: 'HARDNESS', value: '0 ppm', tone: 'green' },
              ]}
            />

            <WtCard
              title="SYSTEM PROCESS"
              isLight={isLight}
              accent="green"
              className="absolute left-[15%] top-[2%] z-20 w-[118px] xl:w-[134px]"
              rows={[
                { label: 'SOFTENER', value: 'RUNNING', tone: 'green' },
                { label: 'DEMIN', value: 'RUNNING', tone: 'green' },
                { label: 'FEEDWATER', value: 'NORMAL', tone: 'green' },
              ]}
            />

            {/* Softener & NaCl */}
            <WtCard
              title="INLET HARDNESS"
              isLight={isLight}
              accent="amber"
              className="absolute left-[2.5%] top-[28%] z-20 w-[88px] xl:w-[100px]"
              rows={[{ label: 'RAW', value: '35 ppm', tone: 'amber' }]}
            />

            <span
              className={cn(
                'absolute bottom-[20%] left-[3%] -rotate-90 font-display text-[11px] font-bold tracking-wider xl:text-xs',
                isLight ? 'text-slate-800' : 'text-[#0B1118]'
              )}
            >
              NaCl
            </span>

            <WtCard
              title="SOFTENER"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[14%] top-[56%] z-20 w-[96px] xl:w-[108px]"
              rows={[{ label: 'PRESS', value: '3.65 bar' }]}
            />

            <WtCard
              title="PUMP 1 (BRINE)"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[13%] left-[9%] z-20 w-[86px] xl:w-[98px]"
              rows={[{ label: 'AMP', value: '10 A' }]}
            />

            {/* Demin & H2SO4 */}
            <WtCard
              title="OUTLET HARDNESS"
              isLight={isLight}
              accent="amber"
              className="absolute left-[25%] top-[28%] z-20 w-[92px] xl:w-[104px]"
              rows={[{ label: 'SOFTENER', value: '15 ppm', tone: 'amber' }]}
            />

            <span
              className={cn(
                'absolute bottom-[20%] left-[27.5%] -rotate-90 font-display text-[11px] font-bold tracking-wider xl:text-xs',
                isLight ? 'text-slate-800' : 'text-[#0B1118]'
              )}
            >
              H₂SO₄
            </span>

            <WtCard
              title="DEMIN"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[38%] top-[56%] z-20 w-[96px] xl:w-[108px]"
              rows={[{ label: 'PRESS', value: '3.65 bar' }]}
            />

            <WtCard
              title="PUMP 2 (ACID)"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[13%] left-[33%] z-20 w-[86px] xl:w-[98px]"
              rows={[{ label: 'AMP', value: '10 A' }]}
            />

            <WtCard
              title="PUMP 3"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[10%] left-[44%] z-20 w-[76px] xl:w-[86px]"
              rows={[{ label: 'AMP', value: '10 A' }]}
            />

            <WtCard
              title="FINAL HARDNESS"
              isLight={isLight}
              accent="green"
              className="absolute bottom-[1%] left-[45%] z-20 w-[90px] xl:w-[102px]"
              rows={[{ label: 'DEMIN', value: '0 ppm', tone: 'green' }]}
            />

            <WtCard
              title="PUMP 4"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[10%] left-[56%] z-20 w-[76px] xl:w-[86px]"
              rows={[{ label: 'AMP', value: '10 A' }]}
            />

            {/* Top-Right: Deaerator & Dosing */}
            <WtCard
              title="DEAERATOR"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[56%] top-[14%] z-20 w-[104px] xl:w-[118px]"
              rows={[
                { label: 'PRESS', value: '3.65 bar' },
                { label: 'TEMP', value: '110.6 °C', tone: 'amber' },
              ]}
            />

            <WtCard
              title="LP VALVE"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[69.5%] top-[8%] z-20 w-[86px] xl:w-[98px]"
              rows={[{ label: 'PRESS', value: '3.65 bar' }]}
            />

            <WtCard
              title="TO BOILER PUMP"
              isLight={isLight}
              accent="cyan"
              className="absolute right-[1.5%] top-[12%] z-20 w-[98px] xl:w-[112px]"
              rows={[
                { label: 'PUMP 1', value: '10 A' },
                { label: 'PUMP 2', value: '10 A' },
              ]}
            />

            <WtCard
              title="TO BOILER FLOW"
              isLight={isLight}
              accent="green"
              className="absolute right-[1%] top-[35%] z-20 w-[98px] xl:w-[112px]"
              rows={[{ label: 'FLOW', value: '23.6 m³/hr', tone: 'green' }]}
            />

            {/* Feedwater Storage Tank & Pumps */}
            <WtCard
              title="FW TANK"
              isLight={isLight}
              accent="green"
              className="absolute left-[64%] top-[52%] z-20 w-[98px] xl:w-[112px]"
              rows={[
                { label: 'LEVEL', value: '80 %', tone: 'green' },
                { label: 'TEMP', value: '110.6 °C', tone: 'amber' },
              ]}
            />

            <WtCard
              title="DEAERATOR PUMP"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[16%] left-[70%] z-20 w-[98px] xl:w-[112px]"
              rows={[
                { label: 'PUMP 1', value: '10 A' },
                { label: 'PUMP 2', value: '10 A' },
              ]}
            />

            <WtCard
              title="VALVE PUMP"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[16%] right-[1.5%] z-20 w-[96px] xl:w-[108px]"
              rows={[
                { label: 'PUMP 1', value: '10 A' },
                { label: 'PUMP 2', value: '10 A' },
              ]}
            />

            <WtCard
              title="STEAM IN"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[2%] right-[8%] z-20 w-[96px] xl:w-[108px]"
              rows={[{ label: 'PRESS', value: '3.05 bar' }]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
