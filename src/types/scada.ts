export type EquipmentStatus = 'normal' | 'warning' | 'critical' | 'offline'

export type EquipmentCategory =
  | 'reactor'
  | 'pump'
  | 'turbine'
  | 'compressor'
  | 'storage'
  | 'valve'

export type IndustrialProtocol = 'OPC UA' | 'MQTT' | 'Modbus TCP' | 'WebSocket'

export interface EquipmentUnit {
  id: string
  name: string
  subtitle: string
  category: EquipmentCategory
  facilityId: string
  status: EquipmentStatus
  operatingLoad: number
  temperature: number
  pressure: number
  flowRate: number
  voltage: number
  lastUpdated: string
  protocol: IndustrialProtocol
  stateLabel?: 'EMPTY' | 'PENDING' | 'CLOSED'
  badgeCount?: number
  manufacturer: string
  firmware: string
}

export type SensorType =
  | 'temperature'
  | 'pressure'
  | 'flow'
  | 'humidity'
  | 'voltage'
  | 'current'
  | 'water_level'

export interface SensorReading {
  id: string
  equipmentId: string
  name: string
  type: SensorType
  value: number
  unit: string
  minRange: number
  maxRange: number
  normalMin: number
  normalMax: number
  status: EquipmentStatus
  trend: 'up' | 'down' | 'stable'
  delta: string
  updatedAt: string
}

export type AlarmSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export interface ScadaAlarm {
  id: string
  title: string
  description: string
  sourceEquipmentId: string
  sourceEquipmentName: string
  severity: AlarmSeverity
  timestamp: string
  acknowledged: boolean
  acknowledgedBy?: string
  facilityId: string
}

export interface ScadaSuggestion {
  id: string
  title: string
  description: string
  actionLabel: string
  targetEquipmentId?: string
}

export interface ScadaTask {
  id: string
  title: string
  description: string
  badges: Array<{ label: string; variant: 'critical' | 'system' | 'todo' | 'success' }>
  timestamp: string
  assignee?: string
  completed: boolean
  filterGroup: 'today' | 'overdue'
}

export interface ScadaEvent {
  id: string
  title: string
  description: string
  source: string
  timestamp: string
  type: 'telemetry' | 'security' | 'control' | 'maintenance'
}

export interface TelemetryPoint {
  time: string
  temperature: number
  pressure: number
  flowRate: number
  performance: number
}

export interface Facility {
  id: string
  name: string
  code: string
  location: string
  weatherCondition: string
  weatherTempF: number
  uptimePercent: number
  activeNodes: number
}

export interface GatewayConfig {
  id: string
  protocol: 'MQTT' | 'WebSocket' | 'REST API' | 'OPC UA'
  endpoint: string
  status: 'connected' | 'standby' | 'disconnected'
  latencyMs: number
  enabled: boolean
}

export type TimeRange = '15m' | '1h' | '6h' | '24h' | '7d'
