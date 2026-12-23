import { useState } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import boilerImg from '@/assets/boiler-house.png'
import { BoilerSettingsPanel } from '@/components/stations/BoilerSettingsPanel'
import { BoilerTrendCharts } from '@/components/stations/BoilerTrendCharts'
import { FurnaceStationPanel } from '@/components/stations/FurnaceStationPanel'
import { WaterLevelPanel } from '@/components/stations/WaterLevelPanel'
import { WaterTreatmentPanel } from '@/components/stations/WaterTreatmentPanel'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

interface MetricRow {
  label: string
  value: string
  tone?: 'default' | 'cyan' | 'green' | 'amber' | 'red' | 'muted'
  onClick?: () => void
}

function BoilerCard({
  title,
  rows,
  isLight,
  accent = 'cyan',
  className,
}: {
  title: string
  rows: MetricRow[]
  isLight: boolean
  accent?: 'cyan' | 'green' | 'amber' | 'red'
  className?: string
}) {
  const dotColor =
    accent === 'red'
      ? 'bg-[#FF653F]'
      : accent === 'amber'
        ? 'bg-[#FFAD32]'
        : accent === 'green'
          ? 'bg-[#36D17C]'
          : 'bg-[#20D6C5]'

  const accentBarColor =
    accent === 'red'
      ? 'bg-[#FF653F]/80'
      : accent === 'amber'
        ? 'bg-[#FFAD32]/80'
        : accent === 'green'
          ? 'bg-[#36D17C]/80'
          : 'bg-[#20D6C5]/60'

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border px-2 py-1.5 backdrop-blur-md select-none transition-all duration-200 xl:rounded-xl',
        isLight
          ? 'border-slate-200/90 bg-white/90 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)]'
          : 'border-white/12 bg-[#0E1722]/85 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]',
        className
      )}
    >
      {/* Top subtle accent line matching Sterilizer TagBadge */}
      <span className={cn('absolute inset-x-2 top-0 h-[1.5px] rounded-full', accentBarColor)} />

      <div className="mb-1 flex items-center justify-between gap-1">
        <span
          className={cn(
            'truncate text-[6.5px] font-semibold uppercase tracking-wider sm:text-[7px] xl:text-[8px]',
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
        {rows.map((row) => {
          const content = (
            <div className="flex items-center justify-between gap-1.5 py-[1.5px] xl:py-[2px]">
              <span
                className={cn(
                  'truncate font-semibold',
                  isLight ? 'text-slate-900' : 'text-[#E2E8F0]'
                )}
              >
                {row.label}
              </span>
              <span
                className={cn(
                  'shrink-0 font-mono font-bold',
                  row.tone === 'red' && (isLight ? 'text-[#E11D48]' : 'text-[#FF653F]'),
                  row.tone === 'green' && (isLight ? 'text-[#16A34A]' : 'text-[#36D17C]'),
                  row.tone === 'amber' && (isLight ? 'text-[#D97706]' : 'text-[#FFAD32]'),
                  row.tone === 'muted' && (isLight ? 'text-slate-400' : 'text-[#7E8C98]'),
                  (!row.tone || row.tone === 'cyan') &&
                  (isLight ? 'text-[#0284C7]' : 'text-[#20D6C5]')
                )}
              >
                {row.value}
              </span>
            </div>
          )

          if (row.onClick) {
            return (
              <button
                key={row.label}
                type="button"
                onClick={row.onClick}
                className="block w-full text-left transition-opacity hover:opacity-75"
              >
                {content}
              </button>
            )
          }

          return <div key={row.label}>{content}</div>
        })}
      </div>
    </div>
  )
}

export function BoilerHouseMimic() {
  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') ?? 'overview'
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  const [pump1Run, setPump1Run] = useState(false)
  const [pump2Run, setPump2Run] = useState(false)
  const [blowdownOn, setBlowdownOn] = useState(true)

  const isFurnaceTab = activeTab === 'furnace'
  const isWaterTab = activeTab === 'water-tds'
  const isGrafikTab = activeTab === 'grafik'
  const isWaterTreatmentTab = activeTab === 'water-treatment'
  const isSettingsView = activeTab === 'settings'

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
            Palm Oil Mill · Water-Tube Boiler P&amp;ID
          </p>
          <h2 className="font-display text-xl font-semibold text-[#F4F7FA]">
            {isSettingsView
              ? 'Boiler House — Parameter & Safety Settings'
              : isFurnaceTab
                ? 'Furnace Station — Combustion & Draft Control'
                : isWaterTab
                  ? 'Water Level & TDS Control — Steam Drum'
                  : isGrafikTab
                    ? 'Boiler House — Trend & Telemetry Analytics'
                    : isWaterTreatmentTab
                      ? 'Water Treatment Plant — Softener, Demin & Deaerator'
                      : 'Boiler House — Steam & Combustion Control'}
          </h2>
        </div>
        {!isSettingsView && !isFurnaceTab && !isWaterTab && !isGrafikTab && !isWaterTreatmentTab && (
          <span className="hidden text-[11px] text-[#7E8C98] sm:inline">
            (Click Pump Status or Blowdown to toggle)
          </span>
        )}
      </div>

      {isSettingsView ? (
        <BoilerSettingsPanel />
      ) : isFurnaceTab ? (
        <FurnaceStationPanel />
      ) : isWaterTab ? (
        <WaterLevelPanel />
      ) : isGrafikTab ? (
        <BoilerTrendCharts />
      ) : isWaterTreatmentTab ? (
        <WaterTreatmentPanel />
      ) : (
        /* Horizontal Scrollable Boiler Mimic Container */
        <div
          className={cn(
            'overflow-x-auto rounded-2xl border p-3 transition-colors',
            isLight
              ? 'border-slate-200/80 bg-slate-100/75'
              : 'border-white/10 bg-[#0B1118]/45'
          )}
        >
          <div className="relative mx-auto min-w-[880px] max-w-[1120px] pt-8 pb-4">
            <img
              src={boilerImg}
              alt="Boiler House P&ID"
              className="pointer-events-none block h-auto w-full select-none object-contain"
            />

            <div className="pointer-events-none absolute inset-0">
              <div className="pointer-events-auto relative h-full w-full">
                {/* Top-Left: Steam */}
                <BoilerCard
                  title="STEAM"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute left-[1%] top-[2%] z-20 w-[108px] xl:w-[122px]"
                  rows={[
                    { label: 'PRESS', value: '20.29 Bar' },
                    { label: 'FLOW', value: '27.4 T/H' },
                    { label: 'TEMP', value: '250.8 °C', tone: 'amber' },
                  ]}
                />

                {/* Top-Center: Steam Drum */}
                <BoilerCard
                  title="STEAM DRUM"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute left-[35%] top-[1%] z-20 w-[120px] xl:w-[136px]"
                  rows={[
                    { label: 'PRESSURE', value: '22.1 bar' },
                    { label: 'STEAM FLOW', value: '24.7 mt/hr' },
                    { label: 'FEED WATER', value: '24.6 mt/hr' },
                    { label: 'WATER LEVEL', value: '52.7 %', tone: 'green' },
                  ]}
                />

                {/* Top-Center-Right: Boiler House Score */}
                <BoilerCard
                  title="BOILER HOUSE SCORE"
                  isLight={isLight}
                  accent="green"
                  className="absolute left-[49.5%] top-[1%] z-20 w-[118px] xl:w-[134px]"
                  rows={[
                    { label: 'SCORE', value: '100 %', tone: 'green' },
                    { label: 'THROUGHPUT', value: '25 m³/hr' },
                    { label: 'STABILITY', value: '100 %', tone: 'green' },
                  ]}
                />

                {/* Top-Right: Efficiency & Emission */}
                <BoilerCard
                  title="EFFICIENCY & EMISSION"
                  isLight={isLight}
                  accent="green"
                  className="absolute left-[63.5%] top-[1%] z-20 w-[138px] xl:w-[156px]"
                  rows={[
                    { label: 'PRESS STABILITY', value: '100 %', tone: 'green' },
                    { label: 'COMBUSTION EFF', value: '100 %', tone: 'green' },
                    { label: 'BLACK SMOKE', value: '10 min', tone: 'amber' },
                  ]}
                />

                {/* Mid-Left: Fuel Feeder */}
                <BoilerCard
                  title="FUEL FEEDER"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute left-[2%] top-[24%] z-20 w-[102px] xl:w-[116px]"
                  rows={[
                    { label: 'NO. 1', value: '40.5 Hz' },
                    { label: 'NO. 2', value: '43.2 Hz' },
                  ]}
                />

                {/* Inside Furnace */}
                <BoilerCard
                  title="FURNACE"
                  isLight={isLight}
                  accent="red"
                  className="absolute left-[18%] top-[40%] z-20 w-[120px] xl:w-[136px]"
                  rows={[
                    { label: 'TEMP', value: '1174.3 °C', tone: 'red' },
                    { label: 'BRIGHTNESS', value: '3860.6 lm', tone: 'amber' },
                    { label: 'DRAFT', value: '-5.31 mmH₂O' },
                  ]}
                />

                {/* Bottom-Left: FD Fan */}
                <BoilerCard
                  title="FD FAN"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute bottom-[2%] left-[1%] z-20 w-[96px] xl:w-[108px]"
                  rows={[
                    { label: 'AMP', value: '11.6 A' },
                    { label: 'HZ', value: '44.5 Hz' },
                  ]}
                />

                {/* Bottom-Furnace: FF Fan */}
                <BoilerCard
                  title="FF FAN"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute bottom-[2%] left-[18%] z-20 w-[96px] xl:w-[108px]"
                  rows={[
                    { label: 'AMP', value: '6.6 A' },
                    { label: 'HZ', value: '34.3 Hz' },
                  ]}
                />

                {/* Lower-Right Furnace: SD Fan */}
                <BoilerCard
                  title="SD FAN"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute bottom-[13%] left-[25.5%] z-20 w-[96px] xl:w-[108px]"
                  rows={[
                    { label: 'AMP', value: '8.9 A' },
                    { label: 'HZ', value: '40.6 Hz' },
                  ]}
                />

                {/* Cyclone Bottom: Dust Conveyor */}
                <BoilerCard
                  title="DUST CONVEYOR"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute bottom-[16%] left-[35%] z-20 w-[96px] xl:w-[108px]"
                  rows={[{ label: 'AMP', value: '5.6 A' }]}
                />

                {/* Bottom-Center: IDF Fan */}
                <BoilerCard
                  title="IDF FAN"
                  isLight={isLight}
                  accent="amber"
                  className="absolute bottom-[2%] left-[38%] z-20 w-[108px] xl:w-[122px]"
                  rows={[
                    { label: 'AMP', value: '110.6 A', tone: 'amber' },
                    { label: 'HZ', value: '45.8 Hz' },
                    { label: 'DRAFT', value: '-25 mmH₂O' },
                  ]}
                />

                {/* Mid-Center: Boiler Water Quality */}
                <BoilerCard
                  title="BOILER WATER"
                  isLight={isLight}
                  accent={blowdownOn ? 'green' : 'amber'}
                  className="absolute bottom-[21%] left-[50%] z-20 w-[106px] xl:w-[120px]"
                  rows={[
                    { label: 'TDS', value: '1,348 mg/L' },
                    {
                      label: 'BLOWDOWN',
                      value: blowdownOn ? 'ON' : 'OFF',
                      tone: blowdownOn ? 'green' : 'red',
                      onClick: () => setBlowdownOn((v) => !v),
                    },
                  ]}
                />

                {/* Bottom-Right of IDF: Dust Airlock */}
                <BoilerCard
                  title="DUST AIRLOCK"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute bottom-[3%] left-[58%] z-20 w-[96px] xl:w-[108px]"
                  rows={[{ label: 'AMP', value: '3.4 A' }]}
                />

                {/* Feed Water Pump 1 */}
                <BoilerCard
                  title="FEED WATER PUMP"
                  isLight={isLight}
                  accent={pump1Run ? 'green' : 'red'}
                  className="absolute left-[57.5%] top-[43%] z-20 w-[108px] xl:w-[122px]"
                  rows={[
                    {
                      label: 'NO. 1',
                      value: pump1Run ? 'RUN' : 'STOP',
                      tone: pump1Run ? 'green' : 'red',
                      onClick: () => setPump1Run((v) => !v),
                    },
                    { label: 'HZ', value: pump1Run ? '48.2 Hz' : '0 Hz' },
                    { label: 'AMP', value: pump1Run ? '24.5 A' : '0 A' },
                  ]}
                />

                {/* Feed Water Pump 2 */}
                <BoilerCard
                  title="FEED WATER PUMP"
                  isLight={isLight}
                  accent={pump2Run ? 'green' : 'red'}
                  className="absolute left-[68.5%] top-[43%] z-20 w-[108px] xl:w-[122px]"
                  rows={[
                    {
                      label: 'NO. 2',
                      value: pump2Run ? 'RUN' : 'STOP',
                      tone: pump2Run ? 'green' : 'red',
                      onClick: () => setPump2Run((v) => !v),
                    },
                    { label: 'HZ', value: pump2Run ? '48.0 Hz' : '0 Hz' },
                    { label: 'AMP', value: pump2Run ? '24.1 A' : '0 A' },
                  ]}
                />

                {/* IDF Speed */}
                <BoilerCard
                  title="SPEED"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute left-[65%] top-[60%] z-20 w-[94px] xl:w-[106px]"
                  rows={[{ label: 'RPM', value: '0 RPM' }]}
                />

                {/* Motor Load Current */}
                <BoilerCard
                  title="CURRENT"
                  isLight={isLight}
                  accent="cyan"
                  className="absolute left-[65%] top-[71%] z-20 w-[94px] xl:w-[106px]"
                  rows={[{ label: 'LOAD', value: '43.3 A' }]}
                />

                {/* Far Right Smokestack: Flued Gas */}
                <BoilerCard
                  title="FLUED GAS"
                  isLight={isLight}
                  accent="amber"
                  className="absolute right-[1.5%] top-[42%] z-20 w-[112px] xl:w-[128px]"
                  rows={[
                    { label: 'TEMP', value: '290 °C', tone: 'amber' },
                    { label: 'O₂', value: '-- %', tone: 'muted' },
                    { label: 'CO₂', value: '-- %', tone: 'muted' },
                    { label: 'CO', value: '-- ppm', tone: 'muted' },
                    { label: 'NOₓ', value: '-- ppm', tone: 'muted' },
                    { label: 'SO₂', value: '-- ppm', tone: 'muted' },
                    { label: 'PM', value: '-- mg/m³', tone: 'muted' },
                    { label: 'H₂O', value: '-- %', tone: 'muted' },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
