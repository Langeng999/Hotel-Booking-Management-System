import { useLocation } from 'react-router-dom'
import { Bell, User } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const PAGE_TITLES = {
  '/dashboard': { en: 'Dashboard Overview', km: 'ទិដ្ឋភាពទូទៅ' },
  '/bookings': { en: 'Bookings', km: 'ការកក់' },
  '/payments': { en: 'Payments', km: 'ការទូទាត់' },
  '/pavilions': { en: 'Pavilions', km: 'បន្ទប់' },
  '/customers': { en: 'Customers', km: 'អតិថិជន' },
  '/services': { en: 'Services', km: 'សេវាកម្ម' },
  '/reports': { en: 'Reports', km: 'របាយការណ៍' },
  '/settings': { en: 'Settings', km: 'ការកំណត់' },
}

function AppHeader() {
  const { lang, setLang } = useLanguage()
  const location = useLocation()
  const isKm = lang === 'km'
  const activeTitle = PAGE_TITLES[location.pathname] || PAGE_TITLES['/dashboard']

  const nowLabel = new Date().toLocaleString(isKm ? 'km-KH' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#EADCE2] bg-white px-6 py-3.5 lg:px-8">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-[#2A2226]">
            {isKm ? activeTitle.km : activeTitle.en}
          </h1>
          <p className="text-[11px] text-[#6E5F66]">{nowLabel}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* EN / ខ្មែរ Language Switch */}
          <div className="inline-flex rounded-full border border-[#EADCE2] bg-[#FAF7F8] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang?.('en')}
              className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${!isKm ? 'bg-[#C96A88] text-white' : 'text-[#6E5F66]'
                }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang?.('km')}
              className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${isKm ? 'bg-[#C96A88] text-white' : 'text-[#6E5F66]'
                }`}
            >
              ខ្មែរ
            </button>
          </div>

          <button
            type="button"
            className="cursor-pointer rounded-full border border-[#EADCE2] bg-white p-2 text-[#6E5F66] hover:bg-[#FAF7F8]"
            aria-label="Notifications"
          >
            <Bell size={16} />
          </button>

          <div className="flex items-center gap-2.5 border-l border-[#EADCE2] pl-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4DCE3]/60 text-[#A84F6B]">
              <User size={16} />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-bold text-[#2A2226]">
                {isKm ? 'អ្នកគ្រប់គ្រង' : 'Admin'}
              </p>
              <p className="text-[10.5px] text-[#6E5F66]">
                {isKm ? 'អ្នកគ្រប់គ្រងប្រព័ន្ធ' : 'Reception Desk Operations'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default AppHeader