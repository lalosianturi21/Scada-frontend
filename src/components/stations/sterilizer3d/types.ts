export type SterilizerOperatingStatus = 'running' | 'idle' | 'warning' | 'alarm' | 'offline'

export interface Sterilizer3DUnitData {
  id: number
  code: string
  name: string
  status: SterilizerOperatingStatus
  statusLabel: 'RUN' | 'STOP' | 'EMERGENCY' | 'WARNING' | 'OFFLINE'
  pressureBar: number
  temperatureC: number
  recipe: string
  actualStep: string
  totalTime: string
  cycleStatus: string
  elapsedTime: string
  alarmStatus: string
  doorIn: 'OPEN' | 'CLOSE'
  doorOut: 'OPEN' | 'CLOSE'
  inletValve: 'OPEN' | 'CLOSE'
  inletSteam2Percent: number
  flashingValve: 'OPEN' | 'CLOSE'
  exhaustValve: 'OPEN' | 'CLOSE'
  condensateValve: 'OPEN' | 'CLOSE'
}

export const STATUS_VISUALS: Record<
  SterilizerOperatingStatus,
  {
    label: string
    hex: string
    badgeClassLight: string
    badgeClassDark: string
    dotClass: string
  }
> = {
  running: {
    label: 'RUN',
    hex: '#36D17C',
    badgeClassLight: 'border-slate-200 bg-slate-100/80 text-[#16A34A]',
    badgeClassDark: 'border-white/10 bg-white/[0.04] text-[#36D17C]',
    dotClass: 'bg-[#36D17C]',
  },
  idle: {
    label: 'STOP',
    hex: '#89949E',
    badgeClassLight: 'border-slate-200 bg-slate-100/80 text-slate-600',
    badgeClassDark: 'border-white/10 bg-white/[0.04] text-[#B9C4CE]',
    dotClass: 'bg-[#89949E]',
  },
  warning: {
    label: 'WARNING',
    hex: '#FFAD32',
    badgeClassLight: 'border-amber-200 bg-amber-50 text-amber-700',
    badgeClassDark: 'border-amber-500/30 bg-amber-500/10 text-[#FFAD32]',
    dotClass: 'bg-[#FFAD32]',
  },
  alarm: {
    label: 'EMERGENCY',
    hex: '#FF653F',
    badgeClassLight: 'border-rose-200 bg-rose-50 text-[#E11D48]',
    badgeClassDark: 'border-white/10 bg-white/[0.04] text-[#FF653F]',
    dotClass: 'bg-[#FF653F]',
  },
  offline: {
    label: 'OFFLINE',
    hex: '#475569',
    badgeClassLight: 'border-slate-200 bg-slate-100 text-slate-400',
    badgeClassDark: 'border-white/5 bg-white/[0.03] text-slate-500',
    dotClass: 'bg-slate-600',
  },
}

/**
 * Realistic Palm Oil Mill (PKS) 3-Peak Vertical Sterilizer demonstration data.
 * Saturated steam pressures/temperatures and staggered batch stages reflect
 * actual mill operation (FFB Loading -> 3-Peak Heating -> Exhaust -> Discharge).
 */
export const DEMO_STERILIZER_3D_UNITS: Sterilizer3DUnitData[] = [
  {
    id: 1,
    code: 'ST-01',
    name: 'STERILIZER 1',
    status: 'running',
    statusLabel: 'RUN',
    pressureBar: 2.85,
    temperatureC: 141.8,
    recipe: 'FFB-3PEAK',
    actualStep: 'Step 7',
    totalTime: '62 min',
    cycleStatus: 'Peak 3 Holding',
    elapsedTime: '01:02:15',
    alarmStatus: 'Normal',
    doorIn: 'CLOSE',
    doorOut: 'CLOSE',
    inletValve: 'OPEN',
    inletSteam2Percent: 85,
    flashingValve: 'CLOSE',
    exhaustValve: 'CLOSE',
    condensateValve: 'CLOSE',
  },
  {
    id: 2,
    code: 'ST-02',
    name: 'STERILIZER 2',
    status: 'running',
    statusLabel: 'RUN',
    pressureBar: 1.45,
    temperatureC: 126.4,
    recipe: 'FFB-3PEAK',
    actualStep: 'Step 2',
    totalTime: '14 min',
    cycleStatus: 'Peak 1 Deaeration',
    elapsedTime: '00:14:08',
    alarmStatus: 'Normal',
    doorIn: 'CLOSE',
    doorOut: 'CLOSE',
    inletValve: 'OPEN',
    inletSteam2Percent: 100,
    flashingValve: 'OPEN',
    exhaustValve: 'CLOSE',
    condensateValve: 'OPEN',
  },
  {
    id: 3,
    code: 'ST-03',
    name: 'STERILIZER 3',
    status: 'idle',
    statusLabel: 'STOP',
    pressureBar: 0.0,
    temperatureC: 42.5,
    recipe: 'FFB-3PEAK',
    actualStep: 'Step 0',
    totalTime: '0 min',
    cycleStatus: 'FFB Top Loading',
    elapsedTime: '00:00:00',
    alarmStatus: 'Normal',
    doorIn: 'OPEN',
    doorOut: 'CLOSE',
    inletValve: 'CLOSE',
    inletSteam2Percent: 0,
    flashingValve: 'CLOSE',
    exhaustValve: 'OPEN',
    condensateValve: 'OPEN',
  },
  {
    id: 4,
    code: 'ST-04',
    name: 'STERILIZER 4',
    status: 'idle',
    statusLabel: 'STOP',
    pressureBar: 0.02,
    temperatureC: 98.4,
    recipe: 'FFB-3PEAK',
    actualStep: 'Step 11',
    totalTime: '88 min',
    cycleStatus: 'Fruit Discharge',
    elapsedTime: '01:28:40',
    alarmStatus: 'Normal',
    doorIn: 'CLOSE',
    doorOut: 'OPEN',
    inletValve: 'CLOSE',
    inletSteam2Percent: 0,
    flashingValve: 'CLOSE',
    exhaustValve: 'OPEN',
    condensateValve: 'OPEN',
  },
]
