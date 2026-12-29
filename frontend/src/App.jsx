import { Navigate, Route, Routes } from 'react-router-dom'
import AppSidebar from './layout/AppSidebar'
import AppHeader from './layout/AppHeader'
import NoticeBar from './layout/NoticeBar'
import FallingLotus from './components/FallingLotus'
import Dashboard from './pages/Dashboard'
import Bookings from './pages/Bookings'
import Payments from './pages/Payments'
import Pavilions from './pages/Pavilions'
import Customers from './pages/Customers'
import Services from './pages/Services'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function App() {
  return (
    <div className="flex min-h-screen bg-[#FAF7F8] text-[#2A2226]">
      <FallingLotus />
      <AppSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <NoticeBar />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/pavilions" element={<Pavilions />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/services" element={<Services />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App