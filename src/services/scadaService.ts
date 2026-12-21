import {
  FACILITIES,
  INITIAL_ALARMS,
  INITIAL_EQUIPMENT,
  INITIAL_EVENTS,
  INITIAL_GATEWAYS,
  INITIAL_SENSORS,
  INITIAL_SUGGESTIONS,
  INITIAL_TASKS,
  INITIAL_TELEMETRY,
} from '@/data/mockScadaData'
import type {
  EquipmentUnit,
  Facility,
  GatewayConfig,
  ScadaAlarm,
  ScadaEvent,
  ScadaSuggestion,
  ScadaTask,
  SensorReading,
  TelemetryPoint,
} from '@/types/scada'

/**
 * Abstraction layer for SCADA telemetry and control operations.
 * Currently backed by simulated industrial data; designed for drop-in
 * replacement with MQTT, WebSocket, REST API, or OPC UA gateway adapters.
 */
export const scadaService = {
  getFacilities(): Facility[] {
    return FACILITIES
  },

  getInitialSnapshot(): {
    equipment: EquipmentUnit[]
    sensors: SensorReading[]
    alarms: ScadaAlarm[]
    suggestions: ScadaSuggestion[]
    tasks: ScadaTask[]
    events: ScadaEvent[]
    telemetry: TelemetryPoint[]
    gateways: GatewayConfig[]
  } {
    return {
      equipment: INITIAL_EQUIPMENT,
      sensors: INITIAL_SENSORS,
      alarms: INITIAL_ALARMS,
      suggestions: INITIAL_SUGGESTIONS,
      tasks: INITIAL_TASKS,
      events: INITIAL_EVENTS,
      telemetry: INITIAL_TELEMETRY,
      gateways: INITIAL_GATEWAYS,
    }
  },

  /**
   * Simulates a single telemetry tick for live monitoring without mutating offline units.
   */
  simulateTelemetryTick(
    equipment: EquipmentUnit[],
    sensors: SensorReading[],
    telemetry: TelemetryPoint[]
  ): {
    equipment: EquipmentUnit[]
    sensors: SensorReading[]
    telemetry: TelemetryPoint[]
  } {
    const jitter = (val: number, range: number, min: number, max: number) => {
      const next = val + (Math.random() - 0.5) * range
      return Number(Math.min(max, Math.max(min, next)).toFixed(1))
    }

    const nextEquipment = equipment.map((unit) => {
      if (unit.status === 'offline') return unit
      const nextLoad = Math.round(jitter(unit.operatingLoad, 2.4, 8, 98))
      return {
        ...unit,
        operatingLoad: nextLoad,
        temperature: jitter(unit.temperature, 1.4, 18, 165),
        pressure: jitter(unit.pressure, 0.4, 1, 22),
        flowRate: jitter(unit.flowRate, 6, 40, 480),
      }
    })

    const nextSensors = sensors.map((sensor) => {
      const nextVal = jitter(sensor.value, (sensor.maxRange - sensor.minRange) * 0.015, sensor.minRange, sensor.maxRange)
      return {
        ...sensor,
        value: nextVal,
        updatedAt: 'just now',
      }
    })

    const lastPoint = telemetry[telemetry.length - 1]
    const now = new Date()
    const timeLabel = now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    })

    const nextPoint: TelemetryPoint = {
      time: timeLabel,
      temperature: jitter(lastPoint?.temperature ?? 110, 4, 65, 160),
      pressure: jitter(lastPoint?.pressure ?? 11.5, 0.8, 5, 20),
      flowRate: Math.round(jitter(lastPoint?.flowRate ?? 320, 14, 180, 460)),
      performance: Math.round(jitter(lastPoint?.performance ?? 89, 3, 72, 99)),
    }

    return {
      equipment: nextEquipment,
      sensors: nextSensors,
      telemetry: [...telemetry.slice(-11), nextPoint],
    }
  },
}
