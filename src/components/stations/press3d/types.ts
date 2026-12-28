export const PRESS_LINE_X = [-3.9, -1.3, 1.3, 3.9]

export type PressLineStatus = 'running' | 'idle' | 'warning'

export interface PressLineUnitData {
  id: number
  name: string
  status: PressLineStatus
  statusLabel: 'RUN' | 'STOP' | 'WARNING'
  digesterTempC: number
  digesterLevelPct: number
  digesterAmpA: number
  pressLoadA: number
  hydraulicBar: number
  dilutionFlowM3h: number
  steamValve: 'OPEN' | 'CLOSE'
  dilutionValve: 'OPEN' | 'CLOSE'
}

export interface PressAuxiliaryState {
  topConveyorRun: boolean
  cakeConveyorRun: boolean
  steamHeaderBar: number
}

export const DEMO_PRESS_LINE_UNITS: PressLineUnitData[] = [
  {
    id: 1,
    name: 'PRESS LINE 01',
    status: 'running',
    statusLabel: 'RUN',
    digesterTempC: 94.2,
    digesterLevelPct: 82,
    digesterAmpA: 36.4,
    pressLoadA: 48.2,
    hydraulicBar: 48,
    dilutionFlowM3h: 4.8,
    steamValve: 'OPEN',
    dilutionValve: 'OPEN',
  },
  {
    id: 2,
    name: 'PRESS LINE 02',
    status: 'running',
    statusLabel: 'RUN',
    digesterTempC: 95.1,
    digesterLevelPct: 85,
    digesterAmpA: 37.1,
    pressLoadA: 49.5,
    hydraulicBar: 50,
    dilutionFlowM3h: 5.1,
    steamValve: 'OPEN',
    dilutionValve: 'OPEN',
  },
  {
    id: 3,
    name: 'PRESS LINE 03',
    status: 'idle',
    statusLabel: 'STOP',
    digesterTempC: 58.4,
    digesterLevelPct: 24,
    digesterAmpA: 0.0,
    pressLoadA: 0.0,
    hydraulicBar: 0,
    dilutionFlowM3h: 0.0,
    steamValve: 'CLOSE',
    dilutionValve: 'CLOSE',
  },
  {
    id: 4,
    name: 'PRESS LINE 04',
    status: 'running',
    statusLabel: 'RUN',
    digesterTempC: 93.8,
    digesterLevelPct: 79,
    digesterAmpA: 35.8,
    pressLoadA: 47.6,
    hydraulicBar: 47,
    dilutionFlowM3h: 4.6,
    steamValve: 'OPEN',
    dilutionValve: 'OPEN',
  },
]
