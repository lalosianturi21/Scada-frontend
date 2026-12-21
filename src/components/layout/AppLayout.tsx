import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { CommandBar } from '@/components/layout/CommandBar'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { EquipmentDetailModal } from '@/components/equipment/EquipmentDetailModal'
import { useScadaStore } from '@/store/useScadaStore'

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const tickTelemetry = useScadaStore((s) => s.tickTelemetry)
  const theme = useScadaStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(theme)
  }, [theme])

  useEffect(() => {
    const interval = setInterval(() => {
      tickTelemetry()
    }, 5000)
    return () => clearInterval(interval)
  }, [tickTelemetry])

  return (
    <div className="scada-ambient-bg min-h-screen w-full p-1.5 sm:p-2.5">
      <div className="glass-shell flex min-h-[calc(100vh-0.75rem)] w-full overflow-hidden rounded-[22px] sm:min-h-[calc(100vh-1.25rem)] lg:rounded-[28px]">
        <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header onOpenMobileMenu={() => setMobileOpen(true)} />

          <main className="flex-1 overflow-y-auto px-4 pb-24 pt-5 md:px-6">
            <Outlet />
          </main>
        </div>
      </div>

      <CommandBar />
      <EquipmentDetailModal />
    </div>
  )
}
