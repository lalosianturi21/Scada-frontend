import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  ChevronDown,
  Clock,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

interface HeaderProps {
  onOpenMobileMenu: () => void
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const dateStr = now
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    .toUpperCase()
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs">
      <Clock className="h-3.5 w-3.5 text-[#20D6C5]" />
      <span className="font-medium tracking-wider text-[#7E8C98]">{dateStr}</span>
      <span className="font-semibold text-[#F4F7FA]">{timeStr}</span>
    </div>
  )
}

const STERILIZER_TABS = [
  { id: 'ai-grading', label: 'AI GRADING - FFB' },
  { id: 'overview', label: 'OVERVIEW' },
  { id: 'line-1', label: 'LINE 1' },
  { id: 'line-2', label: 'LINE 2' },
  { id: 'line-3', label: 'LINE 3' },
  { id: 'line-4', label: 'LINE 4' },
  { id: 'trend', label: 'TREND' },
  { id: 'bpv', label: 'BPV' },
] as const

const BOILER_TABS = [
  { id: 'overview', label: 'OVERVIEW' },
  { id: 'furnace', label: 'FURNACE STATION' },
  { id: 'water-tds', label: 'WATER LEVEL & TDS CONTROL' },
  { id: 'grafik', label: 'GRAFIK' },
  { id: 'water-treatment', label: 'WATER TREATMENT' },
] as const

const VIEW_TABS = [
  { id: 'process', label: 'PROCESS VIEW' },
  { id: 'maintenance', label: 'MAINTENANCE VIEW' },
  { id: 'settings', label: 'SETTINGS', icon: Settings },
] as const

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const stationParam = searchParams.get('station')
  const isSterilizerPage =
    location.pathname === '/monitoring' && stationParam === 'sterilizer-station'
  const isBoilerPage =
    location.pathname === '/monitoring' && stationParam === 'boiler-house'
  const stationTabs = isBoilerPage ? BOILER_TABS : isSterilizerPage ? STERILIZER_TABS : null
  const activeProcessTab = searchParams.get('tab') ?? 'overview'
  const activeViewTab = searchParams.get('view') ?? 'process'

  const alarms = useScadaStore((s) => s.alarms)
  const acknowledgeAlarm = useScadaStore((s) => s.acknowledgeAlarm)
  const theme = useScadaStore((s) => s.theme)
  const toggleTheme = useScadaStore((s) => s.toggleTheme)
  const currentUser = useScadaStore((s) => s.currentUser)
  const logout = useScadaStore((s) => s.logout)

  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const unacknowledged = alarms.filter((a) => !a.acknowledged)

  return (
    <header
      ref={headerRef}
      className="relative z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3 md:px-6"
    >
      {/* Mobile Hamburger Button (Row 1 Left on < lg) */}
      <button
        type="button"
        onClick={onOpenMobileMenu}
        aria-label="Open menu"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#B9C4CE] hover:text-[#F4F7FA] lg:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Center/Left Cluster: Station/Line Tabs or Standard Header (Row 2 on < lg, Row 1 Left on lg+) */}
      <div className="order-last flex w-full flex-wrap items-center gap-2.5 lg:order-none lg:w-auto lg:flex-1">

        {stationTabs ? (
          <>
            {/* Primary Process / Station Tabs (Sterilizer or Boiler House) */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1">
              {stationTabs.map((tab) => {
                const isActive = activeProcessTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      const next = new URLSearchParams(searchParams)
                      next.set('tab', tab.id)
                      setSearchParams(next)
                    }}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-[11px] font-bold tracking-wide transition-all',
                      isActive
                        ? 'bg-[#20D6C5] text-[#0B1118] shadow-[0_0_16px_rgba(32,214,197,0.45)]'
                        : 'text-[#89949E] hover:bg-white/[0.06] hover:text-[#F4F7FA]'
                    )}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* Secondary View Mode Tabs (Sterilizer Station only) */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1">
              {VIEW_TABS.map((tab) => {
                const isActive = activeViewTab === tab.id
                const Icon = 'icon' in tab ? tab.icon : null
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      const next = new URLSearchParams(searchParams)
                      next.set('view', tab.id)
                      setSearchParams(next)
                    }}
                    className={cn(
                      'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold tracking-wide transition-all',
                      isActive
                        ? 'bg-[#20D6C5] text-[#0B1118] shadow-[0_0_16px_rgba(32,214,197,0.45)]'
                        : 'text-[#89949E] hover:bg-white/[0.06] hover:text-[#F4F7FA]'
                    )}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <>
            {/* Standard SCADA Header */}
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#20D6C5] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#20D6C5]" />
              </span>
              <span className="font-display text-xs font-semibold tracking-wide text-[#F4F7FA]">
                SAMOPI SCADA
              </span>
              <span className="text-[11px] text-[#36D17C]">NOMINAL</span>
            </div>

            <LiveClock />
          </>
        )}
      </div>

      {/* Right Cluster: Theme Switcher + Notifications + Profile */}
      <div className="flex items-center gap-2.5">
        {/* Theme Switcher (Dark / White) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to White Theme' : 'Switch to Dark Theme'}
          title={theme === 'dark' ? 'Switch to White Theme' : 'Switch to Dark Theme'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#B9C4CE] transition-colors hover:border-[#20D6C5]/40 hover:text-[#20D6C5]"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-[#FFAD32]" /> : <Moon className="h-4 w-4 text-[#20D6C5]" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o)
              setProfileOpen(false)
            }}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#B9C4CE] transition-colors hover:border-[#20D6C5]/40 hover:text-[#F4F7FA]"
          >
            <Bell className="h-4 w-4" />
            {unacknowledged.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF653F] px-1 text-[10px] font-bold text-white shadow-[0_0_10px_rgba(255,101,63,0.7)]">
                {unacknowledged.length}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/12 bg-[#101A23]/95 p-3 shadow-2xl backdrop-blur-xl"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#F4F7FA]">Active Alarms</span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false)
                      navigate('/alarms')
                    }}
                    className="text-[11px] font-medium text-[#20D6C5] hover:underline"
                  >
                    View Console
                  </button>
                </div>
                <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                  {unacknowledged.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#7E8C98]">
                      All alarms acknowledged
                    </p>
                  ) : (
                    unacknowledged.map((alarm) => (
                      <div
                        key={alarm.id}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-medium text-[#F4F7FA]">{alarm.title}</p>
                          <span className="shrink-0 rounded bg-[#FF653F]/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#FF653F]">
                            {alarm.severity}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#7E8C98]">
                          {alarm.sourceEquipmentId} · {alarm.sourceEquipmentName}
                        </p>
                        <button
                          type="button"
                          onClick={() => acknowledgeAlarm(alarm.id)}
                          className="mt-2 text-[11px] font-medium text-[#20D6C5] hover:underline"
                        >
                          Acknowledge
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o)
              setNotifOpen(false)
            }}
            aria-label="User profile"
            className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-2.5 text-xs text-[#F4F7FA] transition-colors hover:border-[#20D6C5]/40"
          >
            <User className="h-4 w-4 text-[#20D6C5]" />
            <span className="hidden font-medium md:inline">A. Vance</span>
            <ChevronDown className="h-3 w-3 text-[#7E8C98]" />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/12 bg-[#101A23]/95 p-2 shadow-2xl backdrop-blur-xl"
              >
                <div className="border-b border-white/10 px-3 py-2">
                  <p className="text-xs font-semibold text-[#F4F7FA]">
                    {currentUser?.name ?? 'Alex Vance'}
                  </p>
                  <p className="text-[11px] text-[#7E8C98]">
                    {currentUser?.role ?? 'Lead Mill Operator'}
                  </p>
                </div>
                <div className="mt-1 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      navigate('/settings')
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-[#B9C4CE] hover:bg-white/[0.06] hover:text-[#F4F7FA]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#20D6C5]" />
                    Gateway &amp; Security
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      logout()
                      navigate('/login')
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-[#FF653F] hover:bg-[#FF653F]/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
