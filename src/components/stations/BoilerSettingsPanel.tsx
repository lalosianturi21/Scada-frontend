import { useState } from 'react'
import { Activity, Check, Droplets, Flame, Gauge, RotateCcw } from 'lucide-react'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

export function BoilerSettingsPanel() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  // Steam & Drum Control
  const [drumTarget, setDrumTarget] = useState('22.1')
  const [headerTarget, setHeaderTarget] = useState('20.3')
  const [levelSp, setLevelSp] = useState('50.0')
  const [feedFlowTarget, setFeedFlowTarget] = useState('30.0')
  const [drumLowTrip, setDrumLowTrip] = useState('25.0')
  const [drumHighAlarm, setDrumHighAlarm] = useState('80.0')

  // Combustion & Furnace Safety
  const [furnaceMaxTemp, setFurnaceMaxTemp] = useState('1220')
  const [furnaceDraftTarget, setFurnaceDraftTarget] = useState('-5.3')
  const [excessO2Target, setExcessO2Target] = useState('6.4')
  const [feederBaseHz, setFeederBaseHz] = useState('41.5')
  const [autoDraft, setAutoDraft] = useState(true)
  const [highTempCutoff, setHighTempCutoff] = useState(true)
  const [lowLevelTrip, setLowLevelTrip] = useState(true)

  // Water Treatment & Blowdown
  const [maxTds, setMaxTds] = useState('1500')
  const [maxHardness, setMaxHardness] = useState('1.0')
  const [blowdownTriggerTds, setBlowdownTriggerTds] = useState('1350')
  const [deaeratorTemp, setDeaeratorTemp] = useState('110.6')
  const [deaeratorPress, setDeaeratorPress] = useState('3.65')
  const [chemDosingRatio, setChemDosingRatio] = useState('18.0')

  // Pumps, Fans & Emissions
  const [equipEnabled, setEquipEnabled] = useState<Record<string, boolean>>({
    'FWP 1': true,
    'FWP 2': true,
    'IDF FAN': true,
    'FD FAN': true,
  })
  const [leadLagMode, setLeadLagMode] = useState<'ALTERNATE' | 'FWP 1' | 'FWP 2'>('ALTERNATE')
  const [logInterval, setLogInterval] = useState<'5s' | '15s' | '30s' | '60s'>('15s')
  const [smokeAlert, setSmokeAlert] = useState(true)
  const [tripPush, setTripPush] = useState(true)

  const [savedToast, setSavedToast] = useState(false)

  const cardClass = 'glass-card rounded-[22px] p-5'

  const iconBoxClass = cn(
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border',
    isLight ? 'border-slate-200 bg-white/80' : 'border-white/[0.08] bg-white/[0.04]'
  )

  const rowClass = cn(
    'flex items-center justify-between gap-3 py-2.5',
    isLight ? 'border-slate-200/70' : 'border-white/[0.06]'
  )

  const inputClass = cn(
    'w-16 rounded-lg border px-2 py-1 text-right font-mono text-xs font-semibold tabular-nums focus:border-[#20D6C5] focus:outline-none',
    isLight
      ? 'border-slate-200 bg-white text-slate-900'
      : 'border-white/10 bg-black/25 text-[#F4F7FA]'
  )

  const labelClass = cn('text-xs font-medium', isLight ? 'text-slate-700' : 'text-[#B9C4CE]')
  const titleClass = cn(
    'font-display text-sm font-semibold',
    isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
  )

  const handleSave = () => {
    setSavedToast(true)
    setTimeout(() => setSavedToast(false), 2500)
  }

  const handleReset = () => {
    setDrumTarget('22.1')
    setHeaderTarget('20.3')
    setLevelSp('50.0')
    setFeedFlowTarget('30.0')
    setDrumLowTrip('25.0')
    setDrumHighAlarm('80.0')
    setFurnaceMaxTemp('1220')
    setFurnaceDraftTarget('-5.3')
    setExcessO2Target('6.4')
    setFeederBaseHz('41.5')
    setAutoDraft(true)
    setHighTempCutoff(true)
    setLowLevelTrip(true)
    setMaxTds('1500')
    setMaxHardness('1.0')
    setBlowdownTriggerTds('1350')
    setDeaeratorTemp('110.6')
    setDeaeratorPress('3.65')
    setChemDosingRatio('18.0')
    setEquipEnabled({ 'FWP 1': true, 'FWP 2': true, 'IDF FAN': true, 'FD FAN': true })
    setLeadLagMode('ALTERNATE')
    setLogInterval('15s')
    setSmokeAlert(true)
    setTripPush(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Card 1: Steam & Drum Control */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Gauge className="h-4 w-4 text-[#20D6C5]" />
            </div>
            <h3 className={titleClass}>Steam &amp; Drum Level Control</h3>
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {[
              { label: 'Steam Drum Target Pressure', value: drumTarget, onChange: setDrumTarget, unit: 'Bar' },
              { label: 'Main Header Target Pressure', value: headerTarget, onChange: setHeaderTarget, unit: 'Bar' },
              { label: 'Drum Water Level Setpoint', value: levelSp, onChange: setLevelSp, unit: '%' },
              { label: 'Feedwater Flow Target', value: feedFlowTarget, onChange: setFeedFlowTarget, unit: 'T/H' },
              { label: 'Drum Low-Low Trip Level', value: drumLowTrip, onChange: setDrumLowTrip, unit: '%' },
              { label: 'Drum High-High Alarm Level', value: drumHighAlarm, onChange: setDrumHighAlarm, unit: '%' },
            ].map((row) => (
              <div key={row.label} className={rowClass}>
                <span className={labelClass}>{row.label}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className={inputClass}
                  />
                  <span className="w-7 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Combustion & Furnace Safety */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Flame className="h-4 w-4 text-[#FF653F]" />
            </div>
            <h3 className={titleClass}>Combustion &amp; Furnace Safety</h3>
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {[
              { label: 'Furnace Max Temp Alarm', value: furnaceMaxTemp, onChange: setFurnaceMaxTemp, unit: '°C' },
              { label: 'Furnace Target Draft', value: furnaceDraftTarget, onChange: setFurnaceDraftTarget, unit: 'mmH₂O' },
              { label: 'Excess Air / O₂ Target', value: excessO2Target, onChange: setExcessO2Target, unit: '%' },
              { label: 'Fuel Feeder Base Speed', value: feederBaseHz, onChange: setFeederBaseHz, unit: 'Hz' },
            ].map((row) => (
              <div key={row.label} className={rowClass}>
                <span className={labelClass}>{row.label}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className={inputClass}
                  />
                  <span className="w-11 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}

            {[
              {
                label: 'Auto Draft Balance (FD / IDF)',
                enabled: autoDraft,
                onToggle: () => setAutoDraft((v) => !v),
              },
              {
                label: 'High Temp Fuel Cut-Off Interlock',
                enabled: highTempCutoff,
                onToggle: () => setHighTempCutoff((v) => !v),
              },
              {
                label: 'Low Drum Level Burner Trip',
                enabled: lowLevelTrip,
                onToggle: () => setLowLevelTrip((v) => !v),
              },
            ].map((item) => (
              <div key={item.label} className={rowClass}>
                <span className={labelClass}>{item.label}</span>
                <button
                  type="button"
                  onClick={item.onToggle}
                  className={cn(
                    'h-5 w-10 shrink-0 rounded-full p-0.5 transition-colors',
                    item.enabled ? 'bg-[#20D6C5]' : isLight ? 'bg-slate-300' : 'bg-white/15'
                  )}
                >
                  <span
                    className={cn(
                      'block h-4 w-4 rounded-full bg-[#0B1118] transition-transform',
                      item.enabled ? 'translate-x-5' : 'translate-x-0'
                    )}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Water Treatment & Blowdown Limits */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Droplets className="h-4 w-4 text-[#FFAD32]" />
            </div>
            <h3 className={titleClass}>Water Quality &amp; Blowdown Limits</h3>
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {[
              { label: 'Boiler Water Max TDS', value: maxTds, onChange: setMaxTds, unit: 'mg/L' },
              { label: 'Auto Blowdown Trigger TDS', value: blowdownTriggerTds, onChange: setBlowdownTriggerTds, unit: 'mg/L' },
              { label: 'Feedwater Max Hardness', value: maxHardness, onChange: setMaxHardness, unit: 'ppm' },
              { label: 'Deaerator Target Temp', value: deaeratorTemp, onChange: setDeaeratorTemp, unit: '°C' },
              { label: 'Deaerator Target Pressure', value: deaeratorPress, onChange: setDeaeratorPress, unit: 'bar' },
              { label: 'Chemical Dosing Ratio', value: chemDosingRatio, onChange: setChemDosingRatio, unit: 'ppm' },
            ].map((row) => (
              <div key={row.label} className={rowClass}>
                <span className={labelClass}>{row.label}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className={inputClass}
                  />
                  <span className="w-9 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Pump Sequencing, Fans & Emissions */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Activity className="h-4 w-4 text-[#36D17C]" />
            </div>
            <h3 className={titleClass}>Pumps, Fans &amp; Emission Alerts</h3>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['FWP 1', 'FWP 2', 'IDF FAN', 'FD FAN'] as const).map((name) => {
              const active = equipEnabled[name]
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() =>
                    setEquipEnabled((prev) => ({ ...prev, [name]: !prev[name] }))
                  }
                  className={cn(
                    'rounded-xl border py-2 text-center transition-colors',
                    active
                      ? 'border-[#36D17C]/40 bg-[#36D17C]/12 text-[#36D17C]'
                      : isLight
                        ? 'border-slate-200 bg-slate-100 text-slate-500'
                        : 'border-white/[0.08] bg-white/[0.03] text-[#7E8C98]'
                  )}
                >
                  <p className="font-display text-xs font-semibold">{name}</p>
                  <p className="text-[10px]">{active ? 'Active' : 'Standby'}</p>
                </button>
              )
            })}
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            <div className={rowClass}>
              <span className={labelClass}>Feedwater Lead/Lag</span>
              <div className="flex items-center gap-1">
                {(['ALTERNATE', 'FWP 1', 'FWP 2'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLeadLagMode(mode)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors',
                      leadLagMode === mode
                        ? 'bg-[#F4F7FA] text-[#0B1118]'
                        : isLight
                          ? 'text-slate-600 hover:bg-slate-100'
                          : 'text-[#89949E] hover:bg-white/[0.06]'
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className={rowClass}>
              <span className={labelClass}>Historian Interval</span>
              <div className="flex items-center gap-1">
                {(['5s', '15s', '30s', '60s'] as const).map((iv) => (
                  <button
                    key={iv}
                    type="button"
                    onClick={() => setLogInterval(iv)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors',
                      logInterval === iv
                        ? 'bg-[#F4F7FA] text-[#0B1118]'
                        : isLight
                          ? 'text-slate-600 hover:bg-slate-100'
                          : 'text-[#89949E] hover:bg-white/[0.06]'
                    )}
                  >
                    {iv}
                  </button>
                ))}
              </div>
            </div>

            {[
              {
                label: 'Flue Gas Black Smoke Alert',
                enabled: smokeAlert,
                onToggle: () => setSmokeAlert((v) => !v),
              },
              {
                label: 'Push Critical Boiler Trips',
                enabled: tripPush,
                onToggle: () => setTripPush((v) => !v),
              },
            ].map((item) => (
              <div key={item.label} className={rowClass}>
                <span className={labelClass}>{item.label}</span>
                <button
                  type="button"
                  onClick={item.onToggle}
                  className={cn(
                    'h-5 w-10 shrink-0 rounded-full p-0.5 transition-colors',
                    item.enabled ? 'bg-[#20D6C5]' : isLight ? 'bg-slate-300' : 'bg-white/15'
                  )}
                >
                  <span
                    className={cn(
                      'block h-4 w-4 rounded-full bg-[#0B1118] transition-transform',
                      item.enabled ? 'translate-x-5' : 'translate-x-0'
                    )}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleReset}
          className={cn(
            'flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
            isLight
              ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              : 'border-white/10 bg-white/[0.04] text-[#B9C4CE] hover:text-[#F4F7FA]'
          )}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>

        <button
          type="button"
          onClick={handleSave}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-opacity hover:opacity-90',
            isLight ? 'bg-[#0F172A] text-white' : 'bg-[#F4F7FA] text-[#0B1118]'
          )}
        >
          <Check className="h-3.5 w-3.5" />
          {savedToast ? 'Applied' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
