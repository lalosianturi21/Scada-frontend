export interface SubMenuItem {
  id: string
  label: string
}

export const MILL_STATIONS: SubMenuItem[] = [
  { id: 'security', label: 'Security' },
  { id: 'weighbridge', label: 'Weighbridge' },
  { id: 'grading-ramp', label: 'Grading Ramp' },
  { id: 'loading-ramp', label: 'Loading Ramp' },
  { id: 'sterilizer-station', label: 'Sterilizer Station' },
  { id: 'threshing-station', label: 'Threshing Station' },
  { id: 'efb-plant', label: 'EFB Plant' },
  { id: 'press-station', label: 'Press Station' },
  { id: 'kernel-plant', label: 'Kernel Plant' },
  { id: 'oil-clarification-room', label: 'Oil Clarification Room' },
  { id: 'boiler-house', label: 'Boiler House' },
  { id: 'engine-room', label: 'Engine Room' },
  { id: 'raw-water-treatment', label: 'Raw Water Treatment' },
  { id: 'effluent-treatment', label: 'Effluent Treatment' },
  { id: 'daf-osr', label: 'DAF / OSR' },
]

export const MAINTENANCE_TOPICS: SubMenuItem[] = [
  { id: 'machinery-list', label: 'Machinery List' },
  { id: 'spare-part-replacement', label: 'Spare Part Replacement' },
  { id: 'oil-grease', label: 'Oil & Grease' },
]

export const ALARM_TOPICS: SubMenuItem[] = [
  { id: 'system-error', label: 'System Error' },
  { id: 'warning-log', label: 'Warning Log' },
  { id: 'event-history', label: 'Event History' },
]
