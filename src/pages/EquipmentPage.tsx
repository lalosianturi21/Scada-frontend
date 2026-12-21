import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { EquipmentCard } from '@/components/equipment/EquipmentCard'
import { useScadaStore } from '@/store/useScadaStore'
import type { EquipmentStatus } from '@/types/scada'
import { cn } from '@/utils/cn'

export function EquipmentPage() {
  const equipment = useScadaStore((s) => s.equipment)
  const [filter, setFilter] = useState<EquipmentStatus | 'all'>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return equipment.filter(
      (u) =>
        (filter === 'all' || u.status === filter) &&
        (!q || u.id.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
    )
  }, [equipment, filter, query])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-panel rounded-[26px] p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4F7FA]">
            Equipment Directory
          </h1>
          <p className="text-xs text-[#7E8C98]">
            Click any unit to inspect live telemetry, protocol bindings, and firmware status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7E8C98]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID or name..."
              className="h-9 w-52 rounded-full border border-white/10 bg-white/[0.04] pl-8 pr-4 text-xs text-[#F4F7FA] placeholder-[#7E8C98] focus:border-[#20D6C5]/50 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1">
            {(['all', 'normal', 'warning', 'critical', 'offline'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors',
                  filter === s ? 'bg-[#F4F7FA] text-[#0B1118]' : 'text-[#89949E] hover:text-[#F4F7FA]'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((unit, idx) => (
          <EquipmentCard key={unit.id} unit={unit} index={idx} />
        ))}
      </div>
    </motion.div>
  )
}
