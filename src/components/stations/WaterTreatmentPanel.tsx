import waterTreatmentImg from '@/assets/water-treatment.png'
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
        'overflow-x-auto overflow-y-hidden rounded-2xl border px-3 pt-2 pb-3 transition-colors',
        isLight
          ? 'border-slate-200/80 bg-slate-100/75'
          : 'border-white/10 bg-[#0B1118]/45'
      )}
    >
      <div className="relative mx-auto -mt-12 -mb-6 min-w-[880px] max-w-[1140px] xl:-mt-16 xl:-mb-8">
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
              className="absolute left-[1%] top-[13%] z-20 w-[118px] xl:w-[134px]"
              rows={[
                { label: 'FW LEVEL', value: '80 %', tone: 'green' },
                { label: 'FW TDS', value: '45 ppm' },
                { label: 'HARDNESS', value: '0 ppm', tone: 'green' },
              ]}
            />

            <WtCard
              title="SYSTEM STATUS"
              isLight={isLight}
              accent="green"
              className="absolute left-[14.5%] top-[13%] z-20 w-[120px] xl:w-[136px]"
              rows={[
                { label: 'SOFTENER', value: 'RUNNING', tone: 'green' },
                { label: 'DEMIN', value: 'RUNNING', tone: 'green' },
                { label: 'DOSING', value: 'NORMAL', tone: 'green' },
              ]}
            />

            {/* Raw Water Tank & Pump (Left) */}
            <WtCard
              title="RAW WATER TANK"
              isLight={isLight}
              accent="amber"
              className="absolute left-[1%] top-[32%] z-20 w-[110px] xl:w-[124px]"
              rows={[
                { label: 'LEVEL', value: '84 %', tone: 'green' },
                { label: 'HARDNESS', value: '35 ppm', tone: 'amber' },
                { label: 'FLOW', value: '26.4 m³/h' },
              ]}
            />

            <WtCard
              title="RAW WATER PUMP"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[10%] left-[12%] z-20 w-[108px] xl:w-[120px]"
              rows={[
                { label: 'PUMP 1', value: '10 A' },
                { label: 'PRESS', value: '3.8 bar' },
              ]}
            />

            {/* Two Filter / Softener / Demin Vessels (Center-Left) */}
            <WtCard
              title="SOFTENER"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[30%] top-[23%] z-20 w-[98px] xl:w-[110px]"
              rows={[
                { label: 'PRESS', value: '3.65 bar' },
                { label: 'OUTLET', value: '15 ppm', tone: 'amber' },
              ]}
            />

            <WtCard
              title="DEMIN VESSEL"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[41%] top-[23%] z-20 w-[102px] xl:w-[114px]"
              rows={[
                { label: 'PRESS', value: '3.65 bar' },
                { label: 'HARDNESS', value: '0 ppm', tone: 'green' },
              ]}
            />

            {/* Slender Polisher Vessel (Center) */}
            <WtCard
              title="POLISHER"
              isLight={isLight}
              accent="cyan"
              className="absolute left-[52%] top-[27%] z-20 w-[96px] xl:w-[108px]"
              rows={[
                { label: 'DP', value: '0.25 bar' },
                { label: 'FLOW', value: '25.8 m³/h' },
              ]}
            />

            {/* Chemical Dosing Skid & Pumps (Center-Right Bottom) */}
            <WtCard
              title="CHEMICAL DOSING"
              isLight={isLight}
              accent="green"
              className="absolute left-[59.5%] top-[47%] z-20 w-[108px] xl:w-[120px]"
              rows={[
                { label: 'PHOSPHATE', value: 'RUN', tone: 'green' },
                { label: 'SCAVENGER', value: 'RUN', tone: 'green' },
              ]}
            />

            {/* Feedwater Storage Tank (Right) */}
            <WtCard
              title="FEEDWATER TANK"
              isLight={isLight}
              accent="green"
              className="absolute left-[72%] top-[36%] z-20 w-[106px] xl:w-[120px]"
              rows={[
                { label: 'LEVEL', value: '80 %', tone: 'green' },
                { label: 'TEMP', value: '104.8 °C', tone: 'amber' },
                { label: 'TDS', value: '45 ppm' },
              ]}
            />

            {/* Boiler Feed Pump & Header (Far Right) */}
            <WtCard
              title="TO BOILER HEADER"
              isLight={isLight}
              accent="green"
              className="absolute right-[1%] top-[38%] z-20 w-[108px] xl:w-[122px]"
              rows={[
                { label: 'FLOW', value: '23.6 m³/h', tone: 'green' },
                { label: 'PRESS', value: '24.5 bar' },
              ]}
            />

            <WtCard
              title="BOILER FEED PUMP"
              isLight={isLight}
              accent="cyan"
              className="absolute bottom-[10%] right-[1%] z-20 w-[108px] xl:w-[122px]"
              rows={[
                { label: 'PUMP 1', value: '14.2 A' },
                { label: 'STATUS', value: 'RUNNING', tone: 'green' },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
