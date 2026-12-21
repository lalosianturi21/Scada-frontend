import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { AlarmsPage } from '@/pages/AlarmsPage'
import { EquipmentPage } from '@/pages/EquipmentPage'
import { MaintenancePage } from '@/pages/MaintenancePage'
import { MonitoringPage } from '@/pages/MonitoringPage'
import { OverviewPage } from '@/pages/OverviewPage'
import { ReportsPage } from '@/pages/ReportsPage'
import { SensorsPage } from '@/pages/SensorsPage'
import { SettingsPage } from '@/pages/SettingsPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/sensors" element={<SensorsPage />} />
          <Route path="/alarms" element={<AlarmsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
