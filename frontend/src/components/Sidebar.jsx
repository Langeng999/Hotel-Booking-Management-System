import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  Users,
  Sparkles,
  CreditCard,
  FileText,
  Settings,
  LogOut,
} from 'lucide-react'
import logo from '../assets/Image_logo.png'
import { useLanguage } from '../context/LanguageContext'

const menus = [
  { key: 'dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { key: 'bookings', icon: CalendarDays, path: '/bookings', badgeKey: 'bookings' },
  { key: 'pavilions', icon: Building2, path: '/pavilions' },
  { key: 'customers', icon: Users, path: '/customers' },
  {
    key: 'services',
    icon: Sparkles,
    path: '/services',
    labelEn: 'Services',
    labelKm: 'សេវាកម្ម',
  },
  { key: 'payments', icon: CreditCard, path: '/payments' },
  { key: 'reports', icon: FileText, path: '/reports' },
  { key: 'settings', icon: Settings, path: '/settings' },
]

function Sidebar({ pendingBookings = 0, onLogout }) {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const getMenuLabel = (menu) => {
    const translated = t(menu.key)
    if (translated && translated !== menu.key) return translated
    if (menu.labelEn || menu.labelKm) {
      return isKm ? menu.labelKm : menu.labelEn
    }
    return menu.key
  }

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-[#EADCE2] bg-white text-[#2A2226] select-none">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-[#EADCE2] px-4 py-5">
        <img
          src={logo}
          alt="Lotus Pavilion Logo"
          className="h-12 w-12 shrink-0 object-contain"
        />
        <div className="min-w-0 leading-tight">
          <div className="truncate font-serif text-[17px] font-bold tracking-wide">
            <span className="text-[#C96A88]">LOTUS</span>{' '}
            <span className="text-[#C89B7B]">PAVILION</span>
          </div>
          <div className="mt-1 truncate text-[9px] font-semibold tracking-[0.16em] text-[#8E7A82] uppercase">
            {isKm ? 'ប្រព័ន្ធគ្រប់គ្រងការកក់' : 'Booking Management '}
          </div>
        </div>
      </div>

      {/* Section Label */}
      <div className="px-6 pt-5 pb-2">
        <span className="text-[10px] font-semibold tracking-[0.16em] text-[#9A8890] uppercase">
          {isKm ? 'ម៉ឺនុយចម្បង' : 'Main Menu'}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 pr-3">
        {menus.map((menu) => {
          const Icon = menu.icon
          const count = menu.badgeKey === 'bookings' ? pendingBookings : 0

          return (
            <NavLink
              key={menu.key}
              to={menu.path}
              className={({ isActive }) =>
                `group relative flex items-center justify-between rounded-r-full py-2.5 pr-4 pl-6 text-[13.5px] leading-normal transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#F4DCE3] font-semibold text-[#2A2226]'
                    : 'font-medium text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#A84F6B]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full bg-[#C96A88]" />
                  )}

                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      size={18}
                      strokeWidth={1.85}
                      className={
                        isActive
                          ? 'shrink-0 text-[#A84F6B]'
                          : 'shrink-0 text-[#6E5F66] transition-colors group-hover:text-[#A84F6B]'
                      }
                    />
                    <span className="truncate">{getMenuLabel(menu)}</span>
                  </span>

                  {isActive && count > 0 && (
                    <span className="ml-2 shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#A84F6B]">
                      {count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-[#EADCE2] p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] leading-normal font-medium text-[#6E5F66] transition-colors hover:bg-[#FBE8EC] hover:text-[#9E2A3B]"
        >
          <LogOut size={18} strokeWidth={1.85} />
          <span className="truncate">{t('logout')}</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar