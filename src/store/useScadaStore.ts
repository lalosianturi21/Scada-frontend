import { create } from 'zustand'
import { scadaService } from '@/services/scadaService'
import type {
  EquipmentStatus,
  EquipmentUnit,
  Facility,
  GatewayConfig,
  ScadaAlarm,
  ScadaEvent,
  ScadaSuggestion,
  ScadaTask,
  SensorReading,
  TelemetryPoint,
  TimeRange,
} from '@/types/scada'

export interface ScadaUser {
  name: string
  email: string
  role: string
  initials: string
}

export const DEMO_ACCOUNT = {
  email: 'operator@samopi.io',
  password: 'samopi2026',
  user: {
    name: 'Alex Vance',
    email: 'operator@samopi.io',
    role: 'Lead Mill Operator',
    initials: 'AV',
  } satisfies ScadaUser,
}

interface ScadaState {
  isAuthenticated: boolean
  currentUser: ScadaUser | null
  login: (email: string, password: string) => boolean
  logout: () => void

  facilities: Facility[]
  activeFacilityId: string
  equipment: EquipmentUnit[]
  sensors: SensorReading[]
  alarms: ScadaAlarm[]
  suggestions: ScadaSuggestion[]
  tasks: ScadaTask[]
  events: ScadaEvent[]
  telemetry: TelemetryPoint[]
  gateways: GatewayConfig[]

  sidebarExpanded: boolean
  liveStreaming: boolean
  theme: 'dark' | 'light'
  timeRange: TimeRange
  searchQuery: string
  statusFilter: EquipmentStatus | 'all'
  selectedEquipmentId: string | null

  setActiveFacility: (id: string) => void
  toggleSidebar: () => void
  setSidebarExpanded: (expanded: boolean) => void
  toggleLiveStreaming: () => void
  toggleTheme: () => void
  setTheme: (theme: 'dark' | 'light') => void
  setTimeRange: (range: TimeRange) => void
  setSearchQuery: (query: string) => void
  setStatusFilter: (status: EquipmentStatus | 'all') => void
  selectEquipment: (id: string | null) => void

  acknowledgeAlarm: (id: string) => void
  acknowledgeAllAlarms: () => void
  dismissSuggestion: (id: string) => void
  clearSuggestions: () => void
  toggleTaskComplete: (id: string) => void
  addTask: (title: string, description: string) => void
  deleteTask: (id: string) => void
  toggleGateway: (id: string) => void
  tickTelemetry: () => void
}

const snapshot = scadaService.getInitialSnapshot()
const facilities = scadaService.getFacilities()
const initialAuth =
  typeof window !== 'undefined' && window.localStorage.getItem('samopi_auth') === 'true'

export const useScadaStore = create<ScadaState>((set) => ({
  isAuthenticated: initialAuth,
  currentUser: initialAuth ? DEMO_ACCOUNT.user : null,
  login: (email, password) => {
    const valid =
      email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password
    if (valid) {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('samopi_auth', 'true')
      }
      set({ isAuthenticated: true, currentUser: DEMO_ACCOUNT.user })
    }
    return valid
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('samopi_auth')
    }
    set({ isAuthenticated: false, currentUser: null })
  },

  facilities,
  activeFacilityId: facilities[0].id,
  equipment: snapshot.equipment,
  sensors: snapshot.sensors,
  alarms: snapshot.alarms,
  suggestions: snapshot.suggestions,
  tasks: snapshot.tasks,
  events: snapshot.events,
  telemetry: snapshot.telemetry,
  gateways: snapshot.gateways,

  sidebarExpanded: false,
  liveStreaming: true,
  theme: 'dark',
  timeRange: '1h',
  searchQuery: '',
  statusFilter: 'all',
  selectedEquipmentId: null,

  setActiveFacility: (id) => set({ activeFacilityId: id }),
  toggleSidebar: () => set((s) => ({ sidebarExpanded: !s.sidebarExpanded })),
  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
  toggleLiveStreaming: () => set((s) => ({ liveStreaming: !s.liveStreaming })),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setTheme: (theme) => set({ theme }),
  setTimeRange: (timeRange) => set({ timeRange }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  selectEquipment: (selectedEquipmentId) => set({ selectedEquipmentId }),

  acknowledgeAlarm: (id) =>
    set((s) => ({
      alarms: s.alarms.map((a) =>
        a.id === id ? { ...a, acknowledged: true, acknowledgedBy: 'Operator' } : a
      ),
    })),

  acknowledgeAllAlarms: () =>
    set((s) => ({
      alarms: s.alarms.map((a) => ({
        ...a,
        acknowledged: true,
        acknowledgedBy: a.acknowledgedBy ?? 'Operator',
      })),
    })),

  dismissSuggestion: (id) =>
    set((s) => ({
      suggestions: s.suggestions.filter((sug) => sug.id !== id),
    })),

  clearSuggestions: () => set({ suggestions: [] }),

  toggleTaskComplete: (id) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    })),

  addTask: (title, description) =>
    set((s) => ({
      tasks: [
        {
          id: `TSK-${Math.floor(200 + Math.random() * 800)}`,
          title,
          description,
          badges: [{ label: 'To-Do', variant: 'todo' }],
          timestamp: 'Just now',
          completed: false,
          filterGroup: 'today',
        },
        ...s.tasks,
      ],
    })),

  deleteTask: (id) =>
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== id),
    })),

  toggleGateway: (id) =>
    set((s) => ({
      gateways: s.gateways.map((g) =>
        g.id === id
          ? {
              ...g,
              enabled: !g.enabled,
              status: !g.enabled ? 'connected' : 'disconnected',
            }
          : g
      ),
    })),

  tickTelemetry: () =>
    set((s) => {
      if (!s.liveStreaming) return s
      const next = scadaService.simulateTelemetryTick(s.equipment, s.sensors, s.telemetry)
      return {
        equipment: next.equipment,
        sensors: next.sensors,
        telemetry: next.telemetry,
      }
    }),
}))
