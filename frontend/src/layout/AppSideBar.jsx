import { NavLink } from 'react-router-dom'
import {
  Building2, CalendarDays, CreditCard, FileBarChart2, LayoutDashboard,
  LogOut, Settings, Sparkles, Users,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const NAV_ITEMS = [
  { to: '/dashboard', labelEn: 'Dashboard', labelKm: 'ផ្ទាំងគ្រប់គ្រង', Icon: LayoutDashboard },
  { to: '/bookings', labelEn: 'Bookings', labelKm: 'ការកក់', Icon: CalendarDays },
  { to: '/pavilions', labelEn: 'Pavilions', labelKm: 'បន្ទប់', Icon: Building2 },
  { to: '/customers', labelEn: 'Customers', labelKm: 'អតិថិជន', Icon: Users },
  { to: '/services', labelEn: 'Services', labelKm: 'សេវាកម្ម', Icon: Sparkles },
  { to: '/payments', labelEn: 'Payments', labelKm: 'ការទូទាត់', Icon: CreditCard },
  { to: '/reports', labelEn: 'Reports', labelKm: 'របាយការណ៍', Icon: FileBarChart2 },
  { to: '/settings', labelEn: 'Settings', labelKm: 'ការកំណត់', Icon: Settings },
]

function AppSidebar() {
  const { lang } = useLanguage()
  const isKm = lang === 'km'

  return (
    <aside className="no-print sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-[#EADCE2] bg-white">
      <div className="border-b border-[#EADCE2] px-5 py-5">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Lotus Pavilion"
            className="h-9 w-9 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-serif text-sm font-bold tracking-[0.06em] text-[#8E5668]">
              LOTUS PAVILION
            </p>
            <p className="truncate text-[9px] font-semibold tracking-[0.14em] text-[#9A848D] uppercase">
              Booking Management
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.14em] text-[#9A848D] uppercase">
          {isKm ? 'ម៉ឺនុយ' : 'Menu'}
        </p>
        <div className="space-y-1">
          {NAV_ITEMS.map(({ to, labelEn, labelKm, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${isActive
                  ? 'bg-[#F4DCE3] font-semibold text-[#A84F6B]'
                  : 'text-[#5B4D54] hover:bg-[#FAF7F8] hover:text-[#2A2226]'
                }`
              }
            >
              <Icon size={16} />
              <span>{isKm ? labelKm : labelEn}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-[#EADCE2] p-3">
        <button
          type="button"
          onClick={() => console.log('Logout')}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#6E5F66] hover:bg-[#FAF7F8] hover:text-[#9E2A3B]"
        >
          <LogOut size={16} />
          <span>{isKm ? 'ចាកចេញ' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  )
}

export default AppSidebar