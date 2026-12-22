import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { createPortal } from 'react-dom'
import {
  Activity,
  Bell,
  ChevronRight,
  Cpu,
  Factory,
  FileText,
  Gauge,
  Settings,
  Wrench,
  X,
} from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ALARM_TOPICS,
  MAINTENANCE_TOPICS,
  MILL_STATIONS,
  type SubMenuItem,
} from '@/data/millStations'
import { useScadaStore } from '@/store/useScadaStore'
import { cn } from '@/utils/cn'

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

interface NavConfig {
  id: string
  to: string
  label: string
  icon: typeof Activity
  showBadge?: boolean
  subItems?: SubMenuItem[]
  queryParam?: 'station' | 'tab'
}

const NAV_ITEMS: NavConfig[] = [
  { id: 'overview', to: '/', label: 'Overview', icon: Activity },
  {
    id: 'monitoring',
    to: '/monitoring',
    label: 'Mill Stations',
    icon: Factory,
    subItems: MILL_STATIONS,
    queryParam: 'station',
  },
  { id: 'equipment', to: '/equipment', label: 'Equipment', icon: Cpu },
  { id: 'sensors', to: '/sensors', label: 'Sensors', icon: Gauge },
  {
    id: 'alarms',
    to: '/alarms',
    label: 'Alarms & Logs',
    icon: Bell,
    showBadge: true,
    subItems: ALARM_TOPICS,
    queryParam: 'tab',
  },
  {
    id: 'reports',
    to: '/reports',
    label: 'Station Reports',
    icon: FileText,
    subItems: MILL_STATIONS,
    queryParam: 'station',
  },
  {
    id: 'maintenance',
    to: '/maintenance',
    label: 'Maintenance',
    icon: Wrench,
    subItems: MAINTENANCE_TOPICS,
    queryParam: 'tab',
  },
  { id: 'settings', to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const sidebarExpanded = useScadaStore((s) => s.sidebarExpanded)
  const toggleSidebar = useScadaStore((s) => s.toggleSidebar)
  const theme = useScadaStore((s) => s.theme)
  const isLight = theme === 'light'
  const alarms = useScadaStore((s) => s.alarms)
  const unacknowledgedCount = alarms.filter((a) => !a.acknowledged).length

  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const mobileSidebarRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      const insideDesktop = sidebarRef.current?.contains(target) ?? false
      const insideMobile = mobileSidebarRef.current?.contains(target) ?? false
      if (!insideDesktop && !insideMobile) {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSubItemClick = (item: NavConfig, sub: SubMenuItem) => {
    const param = item.queryParam ?? 'tab'
    navigate(`${item.to}?${param}=${sub.id}`)
    setOpenMenuId(null)
    onCloseMobile()
  }

  const renderNavContent = (expanded: boolean, isMobile = false) => (
    <div
      ref={isMobile ? mobileSidebarRef : sidebarRef}
      className="relative flex h-full flex-col justify-between py-5"
    >
      <div>
        {/* Brand Logo + Expand Toggle */}
        <div
          className={cn(
            'mb-8 flex items-center justify-between',
            expanded ? 'px-4' : 'px-2.5'
          )}
        >
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-[0_0_20px_rgba(32,214,197,0.45)]">
              <svg viewBox="0 0 36 36" className="h-9 w-9" fill="none">
                <defs>
                  <linearGradient id="aetherLogoGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2BF0DD" />
                    <stop offset="100%" stopColor="#14C4B4" />
                  </linearGradient>
                  <mask id="aetherRibbonMask">
                    <circle cx="18" cy="18" r="18" fill="white" />
                    <path
                      d="M15.5 2.5C15.5 9.5 23.5 11.5 24.5 18.5C25.2 23.5 22 28.5 19.5 33.5"
                      stroke="black"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10.5 15.5C12.5 20.5 18.5 21.5 20.5 26.5"
                      stroke="black"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </mask>
                </defs>
                <circle
                  cx="18"
                  cy="18"
                  r="18"
                  fill="url(#aetherLogoGrad)"
                  mask="url(#aetherRibbonMask)"
                />
              </svg>
            </div>
            {expanded && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-display text-sm font-semibold tracking-wider text-[#F4F7FA]"
              >
                SAMOPI<span className="text-[#20D6C5]">.IO</span>
              </motion.span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="hidden h-5 w-5 items-center justify-center text-[#36A9B5] transition-all hover:scale-110 hover:text-[#20D6C5] lg:flex"
          >
            <ChevronRight
              className={cn('h-4 w-4 transition-transform duration-300', expanded && 'rotate-180')}
            />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#7E8C98] hover:bg-white/10 hover:text-[#F4F7FA] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-2 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const hasSub = Boolean(item.subItems?.length)
            const isSubOpen = openMenuId === item.id
            const isRouteActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to)

            const isBottomMenu = item.id === 'reports' || item.id === 'maintenance'

            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => {
                  if (hasSub && !isMobile) setOpenMenuId(item.id)
                }}
                onMouseLeave={() => {
                  if (hasSub && !isMobile) setOpenMenuId((prev) => (prev === item.id ? null : prev))
                }}
              >
                <NavLink
                  to={item.to}
                  onClick={(e) => {
                    if (hasSub) {
                      e.preventDefault()
                      setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                    } else {
                      setOpenMenuId(null)
                      onCloseMobile()
                    }
                  }}
                  className={cn(
                    'group relative flex h-11 items-center justify-between rounded-full px-3 transition-colors duration-200',
                    isRouteActive
                      ? 'bg-[#F4F7FA] text-[#0B1118] shadow-[0_0_20px_rgba(32,214,197,0.3)]'
                      : 'text-[#89949E] hover:bg-white/[0.07] hover:text-[#F4F7FA]'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                      <Icon
                        size={20}
                        strokeWidth={1.85}
                        className={cn(
                          'transition-colors',
                          isRouteActive
                            ? 'text-[#0B1118]'
                            : 'text-[#89949E] group-hover:text-[#20D6C5]'
                        )}
                      />
                      {item.showBadge && unacknowledgedCount > 0 && (
                        <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#20D6C5] px-1 text-[10px] font-bold text-[#0B1118] shadow-[0_0_10px_rgba(32,214,197,0.7)]">
                          {unacknowledgedCount}
                        </span>
                      )}
                    </div>

                    {expanded && (
                      <span className="truncate text-[13px] font-medium">{item.label}</span>
                    )}
                  </div>

                  {expanded && hasSub && (
                    <ChevronRight
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 transition-transform',
                        isSubOpen && 'rotate-90'
                      )}
                    />
                  )}

                  {/* Tooltip when collapsed and popover closed */}
                  {!expanded && !isSubOpen && (
                    <span className="pointer-events-none absolute left-14 z-50 hidden whitespace-nowrap rounded-lg border border-white/10 bg-[#101A23]/95 px-2.5 py-1 text-xs font-medium text-[#F4F7FA] opacity-0 shadow-xl transition-opacity group-hover:opacity-100 lg:block">
                      {item.label}
                    </span>
                  )}
                </NavLink>

                {/* Floating Glass Submenu Popover (Desktop Hover, Mobile Inline) */}
                <AnimatePresence>
                  {hasSub && isSubOpen && item.subItems && (
                    <motion.div
                      initial={{ opacity: 0, x: isMobile ? 0 : -6, scale: 0.98 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: isMobile ? 0 : -6, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className={cn(
                        'z-50',
                        isMobile
                          ? 'mt-1.5 w-full pl-3'
                          : expanded
                            ? 'mt-1.5 w-full lg:absolute lg:left-full lg:mt-0 lg:w-60 lg:pl-2'
                            : 'fixed left-20 top-auto -mt-11 w-60 lg:absolute lg:left-full lg:mt-0 lg:pl-3',
                        !isMobile && (isBottomMenu ? 'lg:bottom-0' : 'lg:top-0')
                      )}
                    >
                      <div
                        className={cn(
                          'rounded-2xl border p-2 shadow-2xl',
                          isMobile
                            ? isLight
                              ? 'border-slate-200 bg-slate-50/90'
                              : 'border-white/10 bg-white/[0.04]'
                            : 'border-white/12 bg-[#101A23]/95 backdrop-blur-xl'
                        )}
                      >
                        <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#20D6C5]">
                          {item.label}
                        </p>
                        <div className="flex flex-col">
                          {item.subItems.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => handleSubItemClick(item, sub)}
                              className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs font-medium text-[#F4F7FA] transition-colors hover:bg-white/[0.08] hover:text-[#20D6C5]"
                            >
                              <span>{sub.label}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-[#7E8C98]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </nav>
      </div>

      {/* Bottom Operator Avatar */}
      <div className="px-3">
        <div
          className={cn(
            'flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] p-1.5 transition-colors hover:border-[#20D6C5]/40',
            !expanded && 'justify-center'
          )}
        >
          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-gradient-to-tr from-[#20D6C5]/40 to-[#36A9B5]/20 ring-1 ring-white/20">
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#F4F7FA]">
              AV
            </div>
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#0B1118] bg-[#36D17C]" />
          </div>
          {expanded && (
            <div className="min-w-0 pr-2">
              <p className="truncate text-xs font-medium text-[#F4F7FA]">A. Vance</p>
              <p className="truncate text-[10px] text-[#7E8C98]">Lead Operator</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Expandable Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarExpanded ? 216 : 72 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        className="relative z-40 hidden shrink-0 border-r border-white/[0.08] bg-white/[0.015] lg:block"
      >
        {renderNavContent(sidebarExpanded)}
      </motion.aside>

      {/* Mobile Drawer rendered via Portal above glass-shell & CommandBar */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={onCloseMobile}
                  className="fixed inset-0 z-40 bg-black/55 lg:hidden"
                />
                <motion.aside
                  initial={{ x: -272 }}
                  animate={{ x: 0 }}
                  exit={{ x: -272 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className={cn(
                    'fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r shadow-2xl lg:hidden',
                    isLight
                      ? 'border-slate-200 bg-white'
                      : 'border-white/10 bg-[#0E1722]'
                  )}
                >
                  {renderNavContent(true, true)}
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
