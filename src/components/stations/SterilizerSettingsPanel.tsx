import { useState } from 'react'
import { Activity, Check, Gauge, RotateCcw, ShieldAlert, Timer } from 'lucide-react'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

export function SterilizerSettingsPanel() {
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'

  // Cycle & Recipe
  const [recipe, setRecipe] = useState<'UNFRESH' | 'FRESH' | 'HIGH MOISTURE'>('UNFRESH')
  const [peak1Bar, setPeak1Bar] = useState('1.80')
  const [peak2Bar, setPeak2Bar] = useState('2.40')
  const [peak3Bar, setPeak3Bar] = useState('2.95')
  const [holdMinutes, setHoldMinutes] = useState('42')
  const [deaerationMin, setDeaerationMin] = useState('4')
  const [exhaustMin, setExhaustMin] = useState('6')

  // Safety Interlocks & BPV
  const [maxPressureTrip, setMaxPressureTrip] = useState('3.30')
  const [maxTempAlarm, setMaxTempAlarm] = useState('145.0')
  const [bpvTarget, setBpvTarget] = useState('3.06')
  const [doorSealMin, setDoorSealMin] = useState('0.05')
  const [lowSteamAlarm, setLowSteamAlarm] = useState('2.10')
  const [doorInterlock, setDoorInterlock] = useState(true)
  const [autoPurge, setAutoPurge] = useState(true)
  const [emergencyExhaust, setEmergencyExhaust] = useState(true)

  // Valve Modulate & PID
  const [modMin, setModMin] = useState('50')
  const [modMax, setModMax] = useState('100')
  const [pidP, setPidP] = useState('1.45')
  const [pidI, setPidI] = useState('28')
  const [pidD, setPidD] = useState('4.2')
  const [makeUpDeadband, setMakeUpDeadband] = useState('0.12')
  const [blowOffHyst, setBlowOffHyst] = useState('0.15')

  // Unit Schedule & Notifications
  const [unitEnabled, setUnitEnabled] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
    4: true,
  })
  const [sequenceMode, setSequenceMode] = useState<'STAGGERED' | 'PARALLEL' | 'MANUAL'>('STAGGERED')
  const [logInterval, setLogInterval] = useState<'5s' | '15s' | '30s' | '60s'>('15s')
  const [maxConcurrent, setMaxConcurrent] = useState('2')
  const [cycleTimeoutMin, setCycleTimeoutMin] = useState('65')
  const [archiveRetentionDays, setArchiveRetentionDays] = useState('90')
  const [alarmPush, setAlarmPush] = useState(true)
  const [autoPdfExport, setAutoPdfExport] = useState(true)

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
    setRecipe('UNFRESH')
    setPeak1Bar('1.80')
    setPeak2Bar('2.40')
    setPeak3Bar('2.95')
    setHoldMinutes('42')
    setDeaerationMin('4')
    setExhaustMin('6')
    setMaxPressureTrip('3.30')
    setMaxTempAlarm('145.0')
    setBpvTarget('3.06')
    setDoorSealMin('0.05')
    setLowSteamAlarm('2.10')
    setDoorInterlock(true)
    setAutoPurge(true)
    setEmergencyExhaust(true)
    setModMin('50')
    setModMax('100')
    setPidP('1.45')
    setPidI('28')
    setPidD('4.2')
    setMakeUpDeadband('0.12')
    setBlowOffHyst('0.15')
    setUnitEnabled({ 1: true, 2: true, 3: false, 4: true })
    setSequenceMode('STAGGERED')
    setLogInterval('15s')
    setMaxConcurrent('2')
    setCycleTimeoutMin('65')
    setArchiveRetentionDays('90')
    setAlarmPush(true)
    setAutoPdfExport(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Card 1: Cycle & Recipe Parameters */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Timer className="h-4 w-4 text-[#20D6C5]" />
            </div>
            <h3 className={titleClass}>Sterilization Cycle &amp; Recipe</h3>
          </div>

          <div
            className={cn(
              'mb-3 grid grid-cols-3 gap-1 rounded-full border p-1',
              isLight ? 'border-slate-200 bg-slate-100/80' : 'border-white/[0.08] bg-black/25'
            )}
          >
            {(['UNFRESH', 'FRESH', 'HIGH MOISTURE'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRecipe(r)}
                className={cn(
                  'rounded-full py-1.5 text-[10px] font-semibold tracking-wide transition-colors',
                  recipe === r
                    ? 'bg-[#F4F7FA] text-[#0B1118]'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-[#89949E] hover:text-[#F4F7FA]'
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {[
              { label: 'Peak 1 Target', value: peak1Bar, onChange: setPeak1Bar, unit: 'Bar' },
              { label: 'Peak 2 Target', value: peak2Bar, onChange: setPeak2Bar, unit: 'Bar' },
              { label: 'Peak 3 Target', value: peak3Bar, onChange: setPeak3Bar, unit: 'Bar' },
              { label: 'Holding Time', value: holdMinutes, onChange: setHoldMinutes, unit: 'min' },
              { label: 'Deaeration Time', value: deaerationMin, onChange: setDeaerationMin, unit: 'min' },
              { label: 'Exhaust Blowdown', value: exhaustMin, onChange: setExhaustMin, unit: 'min' },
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
                  <span className="w-6 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Safety Interlocks & Trip Limits */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <ShieldAlert className="h-4 w-4 text-[#FF653F]" />
            </div>
            <h3 className={titleClass}>Safety Interlocks &amp; Trip Limits</h3>
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {[
              { label: 'Max Trip Pressure', value: maxPressureTrip, onChange: setMaxPressureTrip, unit: 'Bar' },
              { label: 'Max Temperature Alarm', value: maxTempAlarm, onChange: setMaxTempAlarm, unit: '°C' },
              { label: 'Door Safe Pressure Max', value: doorSealMin, onChange: setDoorSealMin, unit: 'Bar' },
              { label: 'Low Steam Supply Alarm', value: lowSteamAlarm, onChange: setLowSteamAlarm, unit: 'Bar' },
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
                  <span className="w-6 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}

            {[
              {
                label: 'Door Pressure Interlock Guard',
                enabled: doorInterlock,
                onToggle: () => setDoorInterlock((v) => !v),
              },
              {
                label: 'Auto Condensate Drain Purge',
                enabled: autoPurge,
                onToggle: () => setAutoPurge((v) => !v),
              },
              {
                label: 'Emergency Exhaust Auto-Open',
                enabled: emergencyExhaust,
                onToggle: () => setEmergencyExhaust((v) => !v),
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

        {/* Card 3: Modulate Valve & PID Loop Tuning */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Gauge className="h-4 w-4 text-[#FFAD32]" />
            </div>
            <h3 className={titleClass}>Modulate Valve &amp; PID Tuning</h3>
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            {[
              { label: 'BPV Target Pressure', value: bpvTarget, onChange: setBpvTarget, unit: 'Bar' },
              { label: 'Modulate Min Opening', value: modMin, onChange: setModMin, unit: '%' },
              { label: 'Modulate Max Opening', value: modMax, onChange: setModMax, unit: '%' },
              { label: 'Proportional Gain (Kp)', value: pidP, onChange: setPidP, unit: 'x' },
              { label: 'Integral Time (Ti)', value: pidI, onChange: setPidI, unit: 's' },
              { label: 'Derivative Time (Td)', value: pidD, onChange: setPidD, unit: 's' },
              { label: 'Make-Up Deadband', value: makeUpDeadband, onChange: setMakeUpDeadband, unit: 'Bar' },
              { label: 'Blow-Off Hysteresis', value: blowOffHyst, onChange: setBlowOffHyst, unit: 'Bar' },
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
                  <span className="w-6 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Vessel Enablement & Telemetry Logging */}
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-3">
            <div className={iconBoxClass}>
              <Activity className="h-4 w-4 text-[#36D17C]" />
            </div>
            <h3 className={titleClass}>Vessel Enablement &amp; Logging</h3>
          </div>

          <div className="mb-3 grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((num) => {
              const active = unitEnabled[num]
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setUnitEnabled((prev) => ({ ...prev, [num]: !prev[num] }))}
                  className={cn(
                    'relative overflow-hidden rounded-lg border px-2.5 py-2 text-left transition-colors',
                    isLight
                      ? active
                        ? 'border-slate-300 bg-white text-slate-900 shadow-sm'
                        : 'border-slate-200/80 bg-slate-100/70 text-slate-500'
                      : active
                        ? 'border-white/15 bg-black/30 text-[#F4F7FA]'
                        : 'border-white/[0.06] bg-black/15 text-[#7E8C98]'
                  )}
                >
                  {active && (
                    <span className="absolute inset-x-2 top-0 h-[1.5px] rounded-full bg-[#20D6C5]/70" />
                  )}
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-semibold">ST {num}</span>
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        active ? 'bg-[#36D17C]' : isLight ? 'bg-slate-400' : 'bg-[#7E8C98]'
                      )}
                    />
                  </div>
                  <p
                    className={cn(
                      'mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                      active
                        ? isLight
                          ? 'text-emerald-600'
                          : 'text-[#36D17C]'
                        : isLight
                          ? 'text-slate-400'
                          : 'text-[#7E8C98]'
                    )}
                  >
                    {active ? 'ACTIVE' : 'BYPASS'}
                  </p>
                </button>
              )
            })}
          </div>

          <div className={cn('divide-y', isLight ? 'divide-slate-200/70' : 'divide-white/[0.06]')}>
            <div className={rowClass}>
              <span className={labelClass}>Sequence Mode</span>
              <div
                className={cn(
                  'inline-flex items-center rounded-lg border p-0.5',
                  isLight ? 'border-slate-200 bg-slate-100' : 'border-white/10 bg-black/25'
                )}
              >
                {(['STAGGERED', 'PARALLEL', 'MANUAL'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSequenceMode(mode)}
                    className={cn(
                      'rounded-md px-2 py-1 font-mono text-[10px] font-semibold transition-colors',
                      sequenceMode === mode
                        ? isLight
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-[#20D6C5]/15 text-[#20D6C5]'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-900'
                          : 'text-[#89949E] hover:text-[#F4F7FA]'
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className={rowClass}>
              <span className={labelClass}>Historian Interval</span>
              <div
                className={cn(
                  'inline-flex items-center rounded-lg border p-0.5',
                  isLight ? 'border-slate-200 bg-slate-100' : 'border-white/10 bg-black/25'
                )}
              >
                {(['5s', '15s', '30s', '60s'] as const).map((iv) => (
                  <button
                    key={iv}
                    type="button"
                    onClick={() => setLogInterval(iv)}
                    className={cn(
                      'rounded-md px-2 py-1 font-mono text-[10px] font-semibold transition-colors',
                      logInterval === iv
                        ? isLight
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-[#20D6C5]/15 text-[#20D6C5]'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-900'
                          : 'text-[#89949E] hover:text-[#F4F7FA]'
                    )}
                  >
                    {iv}
                  </button>
                ))}
              </div>
            </div>

            {[
              { label: 'Max Concurrent Vessels', value: maxConcurrent, onChange: setMaxConcurrent, unit: 'unit' },
              { label: 'Cycle Timeout Warning', value: cycleTimeoutMin, onChange: setCycleTimeoutMin, unit: 'min' },
              { label: 'Batch Log Retention', value: archiveRetentionDays, onChange: setArchiveRetentionDays, unit: 'day' },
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
                  <span className="w-6 text-[11px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}

            {[
              { label: 'Push Critical Cycle Alarms', value: alarmPush, onToggle: () => setAlarmPush((v) => !v) },
              { label: 'Auto-Export Batch PDF Log', value: autoPdfExport, onToggle: () => setAutoPdfExport((v) => !v) },
            ].map((toggle) => (
              <div key={toggle.label} className={rowClass}>
                <span className={labelClass}>{toggle.label}</span>
                <button
                  type="button"
                  onClick={toggle.onToggle}
                  className={cn(
                    'h-5 w-10 shrink-0 rounded-full p-0.5 transition-colors',
                    toggle.value ? 'bg-[#20D6C5]' : isLight ? 'bg-slate-300' : 'bg-white/15'
                  )}
                >
                  <span
                    className={cn(
                      'block h-4 w-4 rounded-full bg-[#0B1118] transition-transform',
                      toggle.value ? 'translate-x-5' : 'translate-x-0'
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
