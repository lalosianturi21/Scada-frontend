import { useState } from 'react'
import {
  Activity,
  BellRing,
  Check,
  Gauge,
  MoreHorizontal,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Timer,
} from 'lucide-react'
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
  const [alarmPush, setAlarmPush] = useState(true)

  const [savedToast, setSavedToast] = useState(false)

  const baseCardLayout =
    'relative overflow-hidden rounded-[22px] border p-4 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)] transition-all duration-300 xl:p-5'

  const tileClass = cn(
    'flex items-center justify-between rounded-xl border px-3 py-2',
    isLight ? 'border-slate-200/80 bg-white/75' : 'border-white/[0.08] bg-white/[0.03]'
  )

  const inputClass = cn(
    'w-16 rounded-lg border px-2 py-1 text-center font-display text-xs font-bold focus:border-[#20D6C5] focus:outline-none',
    isLight
      ? 'border-slate-200 bg-white text-[#0284C7]'
      : 'border-white/12 bg-[#0B1118]/70 text-[#20D6C5]'
  )

  const labelClass = cn('text-[10.5px] font-semibold', isLight ? 'text-slate-800' : 'text-[#E2E8F0]')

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
    setAlarmPush(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Card 1: Cycle & Recipe Parameters (Cyan) */}
        <div className={cn('card-glow-cyan', baseCardLayout)}>
          <div className="mb-4 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#20D6C5]/30 bg-[#20D6C5]/12 text-[#20D6C5]">
                <Timer className="h-4 w-4" />
              </div>
              <div>
                <h3
                  className={cn(
                    'font-display text-sm font-semibold',
                    isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                  )}
                >
                  Sterilization Cycle &amp; Recipe
                </h3>
                <p className="text-[10px] text-[#7E8C98]">
                  3-Peak Pressure Targets, Deaeration &amp; Holding Duration
                </p>
              </div>
            </div>
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                isLight
                  ? 'border-slate-200 bg-white/80 text-slate-600'
                  : 'border-white/10 bg-white/[0.06] text-[#B9C4CE]'
              )}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="mb-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7E8C98]">
              Active Recipe Profile
            </p>
            <div
              className={cn(
                'grid grid-cols-3 gap-1.5 rounded-xl border p-1',
                isLight ? 'border-slate-200 bg-slate-100/80' : 'border-white/10 bg-white/[0.03]'
              )}
            >
              {(['UNFRESH', 'FRESH', 'HIGH MOISTURE'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRecipe(r)}
                  className={cn(
                    'rounded-lg py-1.5 text-[10px] font-bold tracking-wide transition-colors',
                    recipe === r
                      ? 'bg-[#20D6C5] text-[#0B1118]'
                      : isLight
                        ? 'text-slate-600 hover:text-slate-900'
                        : 'text-[#89949E] hover:text-[#F4F7FA]'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { label: 'PEAK 1 TARGET', value: peak1Bar, onChange: setPeak1Bar, unit: 'Bar' },
              { label: 'PEAK 2 TARGET', value: peak2Bar, onChange: setPeak2Bar, unit: 'Bar' },
              { label: 'PEAK 3 TARGET', value: peak3Bar, onChange: setPeak3Bar, unit: 'Bar' },
              { label: 'HOLDING TIME', value: holdMinutes, onChange: setHoldMinutes, unit: 'min' },
              { label: 'DEAERATION TIME', value: deaerationMin, onChange: setDeaerationMin, unit: 'min' },
              { label: 'EXHAUST BLOWDOWN', value: exhaustMin, onChange: setExhaustMin, unit: 'min' },
            ].map((row) => (
              <div key={row.label} className={tileClass}>
                <span className={labelClass}>{row.label}</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className={inputClass}
                  />
                  <span className="w-6 text-[10px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Safety Interlocks & BPV Thresholds (Critical Red) */}
        <div className={cn('card-glow-critical', baseCardLayout)}>
          <div className="mb-4 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#FF653F]/30 bg-[#FF653F]/12 text-[#FF653F]">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <h3
                  className={cn(
                    'font-display text-sm font-semibold',
                    isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                  )}
                >
                  Safety Interlocks &amp; Trip Limits
                </h3>
                <p className="text-[10px] text-[#7E8C98]">
                  Overpressure Protection, Door Guards &amp; BPV Thresholds
                </p>
              </div>
            </div>
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                isLight
                  ? 'border-slate-200 bg-white/80 text-slate-600'
                  : 'border-white/10 bg-white/[0.06] text-[#B9C4CE]'
              )}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { label: 'MAX TRIP PRESS', value: maxPressureTrip, onChange: setMaxPressureTrip, unit: 'Bar' },
              { label: 'MAX TEMP ALARM', value: maxTempAlarm, onChange: setMaxTempAlarm, unit: '°C' },
              { label: 'DOOR SAFE MAX', value: doorSealMin, onChange: setDoorSealMin, unit: 'Bar' },
              { label: 'LOW STEAM ALARM', value: lowSteamAlarm, onChange: setLowSteamAlarm, unit: 'Bar' },
            ].map((row) => (
              <div key={row.label} className={tileClass}>
                <span className={labelClass}>{row.label}</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className={inputClass}
                  />
                  <span className="w-6 text-[10px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex flex-col gap-2">
            {[
              {
                label: 'Door Pressure Interlock Guard',
                desc: 'Block Inlet/Outlet door open when vessel pressure > safe limit',
                enabled: doorInterlock,
                onToggle: () => setDoorInterlock((v) => !v),
              },
              {
                label: 'Auto Condensate Drain Purge',
                desc: 'Automatically open condensate valve during pre-heating step',
                enabled: autoPurge,
                onToggle: () => setAutoPurge((v) => !v),
              },
              {
                label: 'Emergency Exhaust Auto-Open',
                desc: 'Force exhaust valve open when pressure exceeds MAX TRIP',
                enabled: emergencyExhaust,
                onToggle: () => setEmergencyExhaust((v) => !v),
              },
            ].map((item) => (
              <div key={item.label} className={tileClass}>
                <div>
                  <p className={labelClass}>{item.label}</p>
                  <p className="text-[9.5px] text-[#7E8C98]">{item.desc}</p>
                </div>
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

        {/* Card 3: Modulate Valve & PID Tuning (Warning Amber) */}
        <div className={cn('card-glow-warning', baseCardLayout)}>
          <div className="mb-4 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#FFAD32]/30 bg-[#FFAD32]/12 text-[#FFAD32]">
                <Gauge className="h-4 w-4" />
              </div>
              <div>
                <h3
                  className={cn(
                    'font-display text-sm font-semibold',
                    isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                  )}
                >
                  Modulate Valve &amp; PID Loop Tuning
                </h3>
                <p className="text-[10px] text-[#7E8C98]">
                  BPV Header Control, Gain Constants &amp; Valve Deadband
                </p>
              </div>
            </div>
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                isLight
                  ? 'border-slate-200 bg-white/80 text-slate-600'
                  : 'border-white/10 bg-white/[0.06] text-[#B9C4CE]'
              )}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              { label: 'BPV TARGET PRESS', value: bpvTarget, onChange: setBpvTarget, unit: 'Bar' },
              { label: 'MODULATE MIN', value: modMin, onChange: setModMin, unit: '%' },
              { label: 'MODULATE MAX', value: modMax, onChange: setModMax, unit: '%' },
              { label: 'PID GAIN (Kp)', value: pidP, onChange: setPidP, unit: 'x' },
              { label: 'INTEGRAL (Ti)', value: pidI, onChange: setPidI, unit: 's' },
              { label: 'DERIVATIVE (Td)', value: pidD, onChange: setPidD, unit: 's' },
              { label: 'MAKE-UP DEADBAND', value: makeUpDeadband, onChange: setMakeUpDeadband, unit: 'Bar' },
              { label: 'BLOW-OFF HYSTERESIS', value: blowOffHyst, onChange: setBlowOffHyst, unit: 'Bar' },
            ].map((row) => (
              <div key={row.label} className={tileClass}>
                <span className={labelClass}>{row.label}</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => row.onChange(e.target.value)}
                    className={inputClass}
                  />
                  <span className="w-6 text-[10px] text-[#7E8C98]">{row.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Unit Activation, Sequencing & Historian (Normal Green) */}
        <div className={cn('card-glow-normal', baseCardLayout)}>
          <div className="mb-4 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#36D17C]/30 bg-[#36D17C]/12 text-[#36D17C]">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h3
                  className={cn(
                    'font-display text-sm font-semibold',
                    isLight ? 'text-slate-900' : 'text-[#F4F7FA]'
                  )}
                >
                  Vessel Enablement &amp; Telemetry Logging
                </h3>
                <p className="text-[10px] text-[#7E8C98]">
                  Active Vessel Selection, Sequencing Mode &amp; Alert Dispatch
                </p>
              </div>
            </div>
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                isLight
                  ? 'border-slate-200 bg-white/80 text-slate-600'
                  : 'border-white/10 bg-white/[0.06] text-[#B9C4CE]'
              )}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Vessel Enable Grid */}
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7E8C98]">
            Sterilizer Units in Auto Sequence
          </p>
          <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[1, 2, 3, 4].map((num) => {
              const active = unitEnabled[num]
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() =>
                    setUnitEnabled((prev) => ({ ...prev, [num]: !prev[num] }))
                  }
                  className={cn(
                    'rounded-xl border px-2.5 py-2 text-center transition-all',
                    active
                      ? 'border-[#20D6C5]/50 bg-[#20D6C5]/15 text-[#20D6C5]'
                      : isLight
                        ? 'border-slate-200 bg-slate-100 text-slate-500'
                        : 'border-white/10 bg-white/[0.03] text-[#7E8C98]'
                  )}
                >
                  <p className="font-display text-[11px] font-bold">ST {num}</p>
                  <p className="text-[9px] font-semibold uppercase">
                    {active ? 'Enabled' : 'Bypass'}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Sequence Mode */}
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7E8C98]">
            Cycle Sequence Mode
          </p>
          <div
            className={cn(
              'mb-3 grid grid-cols-3 gap-1.5 rounded-xl border p-1',
              isLight ? 'border-slate-200 bg-slate-100/80' : 'border-white/10 bg-white/[0.03]'
            )}
          >
            {(['STAGGERED', 'PARALLEL', 'MANUAL'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSequenceMode(mode)}
                className={cn(
                  'rounded-lg py-1.5 text-[10px] font-bold tracking-wide transition-colors',
                  sequenceMode === mode
                    ? 'bg-[#20D6C5] text-[#0B1118]'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-[#89949E] hover:text-[#F4F7FA]'
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {/* Historian Interval */}
            <div className={tileClass}>
              <span className={labelClass}>HISTORIAN LOGGING</span>
              <div className="flex items-center gap-1">
                {(['5s', '15s', '30s', '60s'] as const).map((iv) => (
                  <button
                    key={iv}
                    type="button"
                    onClick={() => setLogInterval(iv)}
                    className={cn(
                      'rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors',
                      logInterval === iv
                        ? 'bg-[#20D6C5] text-[#0B1118]'
                        : isLight
                          ? 'bg-slate-200/70 text-slate-600'
                          : 'bg-white/[0.06] text-[#89949E]'
                    )}
                  >
                    {iv}
                  </button>
                ))}
              </div>
            </div>

            {/* Alert Push */}
            <div className={tileClass}>
              <div className="flex items-center gap-2">
                <BellRing className="h-3.5 w-3.5 text-[#20D6C5]" />
                <span className={labelClass}>Push Critical Cycle Alarms</span>
              </div>
              <button
                type="button"
                onClick={() => setAlarmPush((v) => !v)}
                className={cn(
                  'h-5 w-10 shrink-0 rounded-full p-0.5 transition-colors',
                  alarmPush ? 'bg-[#20D6C5]' : isLight ? 'bg-slate-300' : 'bg-white/15'
                )}
              >
                <span
                  className={cn(
                    'block h-4 w-4 rounded-full bg-[#0B1118] transition-transform',
                    alarmPush ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs text-[#7E8C98]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#20D6C5]" />
          <span>Parameters apply to PLC Sterilizer Controller ST1–ST4 &amp; BPV Header</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
              isLight
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                : 'border-white/12 bg-white/[0.05] text-[#B9C4CE] hover:text-[#F4F7FA]'
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-full bg-[#20D6C5] px-5 py-2 text-xs font-bold text-[#0B1118] shadow-[0_0_16px_rgba(32,214,197,0.4)] transition-transform hover:scale-[1.02]"
          >
            <Check className="h-3.5 w-3.5" />
            {savedToast ? 'Parameters Applied' : 'Apply to PLC'}
          </button>
        </div>
      </div>
    </div>
  )
}
