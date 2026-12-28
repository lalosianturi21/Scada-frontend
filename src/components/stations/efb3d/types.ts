export type EfbPressStatus = 'running' | 'idle' | 'warning'

export interface EfbPressUnitData {
  id: number
  name: string
  status: EfbPressStatus
  statusLabel: 'RUN' | 'STOP' | 'WARNING'
  motorLoadA: number
  hydraulicBar: number
  throughputTph: number
  tempC: number
}

export interface EfbAuxiliaryState {
  topConveyorRun: boolean
  bottomConveyorRun: boolean
  vibroScreenRun: boolean
  pumpsRun: boolean
  liquorTankLevel: number
  steamHeaderBar: number
}

export const DEMO_EFB_PRESS_UNITS: EfbPressUnitData[] = [
  {
    id: 1,
    name: 'EFB PRESS 01',
    status: 'running',
    statusLabel: 'RUN',
    motorLoadA: 42.6,
    hydraulicBar: 68,
    throughputTph: 14.5,
    tempC: 88.4,
  },
  {
    id: 2,
    name: 'EFB PRESS 02',
    status: 'running',
    statusLabel: 'RUN',
    motorLoadA: 44.1,
    hydraulicBar: 70,
    throughputTph: 15.2,
    tempC: 89.1,
  },
  {
    id: 3,
    name: 'EFB PRESS 03',
    status: 'idle',
    statusLabel: 'STOP',
    motorLoadA: 0.0,
    hydraulicBar: 0,
    throughputTph: 0.0,
    tempC: 46.2,
  },
  {
    id: 4,
    name: 'EFB PRESS 04',
    status: 'running',
    statusLabel: 'RUN',
    motorLoadA: 41.8,
    hydraulicBar: 66,
    throughputTph: 14.1,
    tempC: 87.9,
  },
]
