import { useMemo, useState } from 'react'
import { ArrowUpRight, Cpu, Search, Settings, SlidersHorizontal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { TelemetryCharts } from '@/components/charts/TelemetryCharts'
import { RightPanel } from '@/components/dashboard/RightPanel'
import { SystemOverviewStrip } from '@/components/dashboard/SystemOverviewStrip'
import { EquipmentCard } from '@/components/equipment/EquipmentCard'
import { useScadaStore } from '@/store/useScadaStore'
import type { EquipmentStatus } from '@/types/scada'
import { cn } from '@/utils/cn'

type SortBy = 'id' | 'load' | 'temp'

export function OverviewPage() {
  const navigate = useNavigate()
  const equipment = useScadaStore((s) => s.equipment)
  const statusFilter = useScadaStore((s) => s.statusFilter)
  const setStatusFilter = useScadaStore((s) => s.setStatusFilter)
  const searchQuery = useScadaStore((s) => s.searchQuery)
  const setSearchQuery = useScadaStore((s) => s.setSearchQuery)

  const [sortBy, setSortBy] = useState<SortBy>('id')

  const counts = useMemo(
    () => ({
      all: equipment.length,
      normal: equipment.filter((e) => e.status === 'normal').length,
      warning: equipment.filter((e) => e.status === 'warning').length,
      critical: equipment.filter((e) => e.status === 'critical').length,
      offline: equipment.filter((e) => e.status === 'offline').length,
    }),
    [equipment]
  )

  const filteredEquipment = useMemo(() => {
    return equipment
      .filter((unit) => {
        const matchesStatus = statusFilter === 'all' || unit.status === statusFilter
        const q = searchQuery.trim().toLowerCase()
        const matchesSearch =
          !q ||
          unit.id.toLowerCase().includes(q) ||
          unit.name.toLowerCase().includes(q) ||
          unit.subtitle.toLowerCase().includes(q)
        return matchesStatus && matchesSearch
      })
      .sort((a, b) => {
        if (sortBy === 'load') return b.operatingLoad - a.operatingLoad
        if (sortBy === 'temp') return b.temperature - a.temperature
        return a.id.localeCompare(b.id)
      })
  }, [equipment, statusFilter, searchQuery, sortBy])

  const tabs: Array<{ id: EquipmentStatus | 'all'; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'normal', label: 'Normal', count: counts.normal },
    { id: 'warning', label: 'Warning', count: counts.warning },
    { id: 'critical', label: 'Critical', count: counts.critical },
    { id: 'offline', label: 'Offline', count: counts.offline },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Compact System Overview KPI Strip */}
      <SystemOverviewStrip />

      {/* Main 2-Column Layout matching reference proportions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_360px]">
        {/* Left Primary Column */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Primary Equipment Glass Panel (matches reference "Containers" panel) */}
          <section className="glass-panel rounded-[26px] p-5 md:p-6">
            {/* Panel Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Cpu className="h-5 w-5 text-[#B9C4CE]" strokeWidth={1.8} />
                <div>
                  <h1 className="font-display text-lg font-semibold text-[#F4F7FA]">
                    Equipment Units
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative hidden sm:block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7E8C98]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter units..."
                    className="h-8 w-40 rounded-full border border-white/10 bg-white/[0.04] pl-8 pr-3 text-xs text-[#F4F7FA] placeholder-[#7E8C98] focus:border-[#20D6C5]/50 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSortBy((s) => (s === 'id' ? 'load' : s === 'load' ? 'temp' : 'id'))
                  }
                  className="flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 text-xs text-[#B9C4CE] transition-colors hover:border-[#20D6C5]/40 hover:text-[#F4F7FA]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#20D6C5]" />
                  <span>Sort: {sortBy.toUpperCase()}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/settings')}
                  aria-label="Equipment settings"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#B9C4CE] hover:text-[#F4F7FA]"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/equipment')}
                  aria-label="Expand equipment directory"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#20D6C5]/30 bg-[#20D6C5]/10 text-[#20D6C5] hover:bg-[#20D6C5]/20"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Filter Pills Row */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {tabs.map((tab) => {
                const active = statusFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                      active
                        ? 'bg-[#F4F7FA] text-[#0B1118] shadow-md'
                        : 'text-[#B9C4CE] hover:bg-white/[0.06] hover:text-[#F4F7FA]'
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'text-[11px]',
                        active ? 'text-[#0B1118]/70' : 'text-[#7E8C98]'
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* 4-Column Equipment Card Grid */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filteredEquipment.map((unit, idx) => (
                <EquipmentCard key={unit.id} unit={unit} index={idx} />
              ))}
            </div>

            {filteredEquipment.length === 0 && (
              <div className="py-12 text-center text-xs text-[#7E8C98]">
                No equipment units match your current filter.
              </div>
            )}
          </section>

          {/* Compact Real-Time Telemetry Preview */}
          <section className="glass-panel rounded-[26px] p-5 md:p-6">
            <TelemetryCharts compact />
          </section>
        </div>

        {/* Right Sidebar Column */}
        <RightPanel />
      </div>
    </div>
  )
}
