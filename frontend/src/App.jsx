import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
  Bell,
  Building2,
  CalendarDays,
  CreditCard,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Pencil,
  RotateCcw,
  Settings,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react'
import Dashboard from './pages/Dashboard'
import Bookings from './pages/Bookings'
import Payments from './pages/Payments'
import Pavilions from './pages/Pavilions'
import Customers from './pages/Customers'
import Services from './pages/Services'
import Reports from './pages/Reports'
import Settingss from './pages/Settings'
import { useLanguage } from './context/LanguageContext'

const SLIDE_STORAGE_KEY = 'lotus_pavilion_slide_notice_v2'

const DEFAULT_NOTICE = {
  en: [
    'Verify KHQR notifications & 80mm slips before shift handover',
    'Cambodia public holidays are active on the Bookings calendar',
    'Confirm room cleaning status before guest check-in',
    'Check VIP arrivals and late check-out requests at front desk',
  ],
  km: [
    'ពិនិត្យការទូទាត់ KHQR និងបង្កាន់ដៃ 80mm មុនបិទវេន',
    'ថ្ងៃបុណ្យជាតិកម្ពុជា ត្រូវបានបង្ហាញក្នុងប្រតិទិនកក់',
    'ផ្ទៀងផ្ទាត់ការសម្អាតបន្ទប់ មុនពេលភ្ញៀវចូលស្នាក់នៅ',
    'ពិនិត្យភ្ញៀវ VIP និងសំណើចេញយឺតនៅតុទទួលភ្ញៀវ',
  ],
}

const NAV_ITEMS = [
  { to: '/dashboard', labelEn: 'Dashboard', labelKm: 'ផ្ទាំងគ្រប់គ្រង', Icon: LayoutDashboard },
  { to: '/bookings', labelEn: 'Bookings', labelKm: 'ការកក់', Icon: CalendarDays },
  { to: '/pavilions', labelEn: 'Pavilions', labelKm: 'ភូមិគ្រឹះ', Icon: Building2 },
  { to: '/customers', labelEn: 'Customers', labelKm: 'អតិថិជន', Icon: Users },
  { to: '/services', labelEn: 'Services', labelKm: 'សេវាកម្ម', Icon: Sparkles },
  { to: '/payments', labelEn: 'Payments', labelKm: 'ការទូទាត់', Icon: CreditCard },
  { to: '/reports', labelEn: 'Reports', labelKm: 'របាយការណ៍', Icon: FileBarChart2 },
  { to: '/settings', labelEn: 'Settings', labelKm: 'ការកំណត់', Icon: Settings },
]

const PAGE_TITLES = {
  '/dashboard': { en: 'Dashboard Overview', km: 'ទិដ្ឋភាពទូទៅ' },
  '/bookings': { en: 'Bookings', km: 'ការកក់' },
  '/payments': { en: 'Payments', km: 'ការទូទាត់' },
  '/pavilions': { en: 'Pavilions', km: 'ភូមិគ្រឹះ' },
  '/customers': { en: 'Customers', km: 'អតិថិជន' },
  '/services': { en: 'Services', km: 'សេវាកម្ម' },
  '/reports': { en: 'Reports', km: 'របាយការណ៍' },
  '/settings': { en: 'Settings', km: 'ការកំណត់' },
}

function normalizeNotice(rawObj) {
  if (!rawObj || typeof rawObj !== 'object') return DEFAULT_NOTICE

  if (Array.isArray(rawObj.en) && Array.isArray(rawObj.km)) {
    const en = rawObj.en.map((s) => String(s || '').trim()).filter(Boolean)
    const km = rawObj.km.map((s) => String(s || '').trim()).filter(Boolean)
    return {
      en: en.length ? en : DEFAULT_NOTICE.en,
      km: km.length ? km : DEFAULT_NOTICE.km,
    }
  }

  const en = [rawObj.en1, rawObj.en2].map((s) => String(s || '').trim()).filter(Boolean)
  const km = [rawObj.km1, rawObj.km2].map((s) => String(s || '').trim()).filter(Boolean)
  return {
    en: en.length ? en : DEFAULT_NOTICE.en,
    km: km.length ? km : DEFAULT_NOTICE.km,
  }
}

function loadNotice() {
  try {
    const raw = localStorage.getItem(SLIDE_STORAGE_KEY)
    if (!raw) return DEFAULT_NOTICE
    return normalizeNotice(JSON.parse(raw))
  } catch {
    return DEFAULT_NOTICE
  }
}

function PlaceholderPage({ title }) {
  return (
    <div className="bg-[#FAF7F8] px-6 py-8 lg:px-8">
      <div className="mx-auto max-w-[1380px] rounded-2xl border border-[#EADCE2] bg-white p-8">
        <h2 className="font-serif text-2xl font-bold text-[#2A2226]">{title}</h2>
        <p className="mt-1 text-xs text-[#6E5F66]">
          Replace this placeholder with your existing page component.
        </p>
      </div>
    </div>
  )
}

function App() {
  const { lang, setLang } = useLanguage()
  const location = useLocation()
  const isKm = lang === 'km'

  const [notice, setNotice] = useState(loadNotice)
  const [draftNotice, setDraftNotice] = useState(() => ({
    en: [...loadNotice().en],
    km: [...loadNotice().km],
  }))
  const [modalTab, setModalTab] = useState(isKm ? 'km' : 'en')
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(SLIDE_STORAGE_KEY, JSON.stringify(notice))
    } catch {
      // Ignore storage errors
    }
  }, [notice])

  const openSlideModal = () => {
    setDraftNotice({ en: [...notice.en], km: [...notice.km] })
    setModalTab(isKm ? 'km' : 'en')
    setIsSlideModalOpen(true)
  }

  const updateDraftItem = (targetLang, index, value) => {
    setDraftNotice((prev) => {
      const next = [...prev[targetLang]]
      next[index] = value
      return { ...prev, [targetLang]: next }
    })
  }

  const addDraftItem = (targetLang) => {
    setDraftNotice((prev) => ({
      ...prev,
      [targetLang]: [...prev[targetLang], ''],
    }))
  }

  const removeDraftItem = (targetLang, index) => {
    setDraftNotice((prev) => {
      if (prev[targetLang].length <= 1) return prev
      return {
        ...prev,
        [targetLang]: prev[targetLang].filter((_, i) => i !== index),
      }
    })
  }

  const handleSaveNotice = (e) => {
    e.preventDefault()
    const cleanedEn = draftNotice.en.map((s) => s.trim()).filter(Boolean)
    const cleanedKm = draftNotice.km.map((s) => s.trim()).filter(Boolean)
    setNotice({
      en: cleanedEn.length ? cleanedEn : DEFAULT_NOTICE.en,
      km: cleanedKm.length ? cleanedKm : DEFAULT_NOTICE.km,
    })
    setIsSlideModalOpen(false)
  }

  const activeTitle = PAGE_TITLES[location.pathname] || PAGE_TITLES['/dashboard']
  const activeMessages = isKm ? notice.km : notice.en
  const draftMessages = draftNotice[modalTab] || []

  const nowLabel = new Date().toLocaleString(isKm ? 'km-KH' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <div className="flex min-h-screen bg-[#FAF7F8] text-[#2A2226]">
      {/* Left Sidebar */}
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

      {/* Right Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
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

        {/* Clickable Multi-Message Notice Strip */}
        <div className="no-print border-b border-[#EADCE2] bg-[#FAF7F8] px-6 py-1.5 text-[11.5px] text-[#6E5F66] lg:px-8">
          <div className="mx-auto flex max-w-[1380px] items-center gap-3 overflow-hidden">
            <button
              type="button"
              onClick={openSlideModal}
              title={isKm ? 'ចុចដើម្បីកែសម្រួលសារ' : 'Click to edit slide text'}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold text-[#A84F6B] transition-colors hover:bg-[#F4DCE3]/70"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C96A88]" />
              <span>{isKm ? 'ជូនដំណឹង' : 'Notice'}</span>
              <Pencil size={11} />
            </button>

            <span className="text-[#EADCE2]">|</span>

            <div
              role="button"
              tabIndex={0}
              onClick={openSlideModal}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openSlideModal()
                }
              }}
              className="relative min-w-0 flex-1 cursor-pointer overflow-hidden whitespace-nowrap text-left"
            >
              <div className="lotus-slide-track text-[#5B4D54]">
                <div className="lotus-slide-group">
                  {activeMessages.map((msg, idx) => (
                    <span key={`a-${idx}`} className="inline-flex items-center gap-8">
                      <span>{msg}</span>
                      {idx < activeMessages.length - 1 && (
                        <span className="text-[#C96A88]">•</span>
                      )}
                    </span>
                  ))}
                </div>
                <div className="lotus-slide-group" aria-hidden="true">
                  {activeMessages.map((msg, idx) => (
                    <span key={`b-${idx}`} className="inline-flex items-center gap-8">
                      <span>{msg}</span>
                      {idx < activeMessages.length - 1 && (
                        <span className="text-[#C96A88]">•</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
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
            <Route path="/settings" element={<Settingss />} />
          </Routes>
        </main>
      </div>

      {/* Edit Slide Text Modal */}
      {isSlideModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#2A2226]/45 p-4 backdrop-blur-[1px]">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EADCE2] pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2A2226]">
                  {isKm ? 'កែសម្រួលសារជូនដំណឹង' : 'Edit Notice Slide'}
                </h2>
                <p className="text-xs text-[#6E5F66]">
                  {isKm
                    ? 'បន្ថែម ឬកែសារច្រើនសម្រាប់បង្ហាញនៅក្រោម Header'
                    : 'Add, edit, or remove multiple messages shown under all headers.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSlideModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full border border-[#EADCE2] bg-[#FAF7F8] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setModalTab('en')}
                  className={`cursor-pointer rounded-full px-3.5 py-1 transition-colors ${modalTab === 'en' ? 'bg-[#C96A88] text-white' : 'text-[#6E5F66]'
                    }`}
                >
                  English ({draftNotice.en.length})
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('km')}
                  className={`cursor-pointer rounded-full px-3.5 py-1 transition-colors ${modalTab === 'km' ? 'bg-[#C96A88] text-white' : 'text-[#6E5F66]'
                    }`}
                >
                  ខ្មែរ ({draftNotice.km.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => addDraftItem(modalTab)}
                className="cursor-pointer rounded-xl bg-[#F4DCE3] px-3 py-1.5 text-xs font-semibold text-[#A84F6B] hover:bg-[#C96A88] hover:text-white"
              >
                + {isKm ? 'ថែមសារ' : 'Add Text'}
              </button>
            </div>

            <form onSubmit={handleSaveNotice} className="mt-4 space-y-3">
              {draftMessages.map((text, idx) => (
                <div key={`${modalTab}-${idx}`} className="flex items-center gap-2">
                  <span className="w-6 shrink-0 text-center text-xs font-bold text-[#8E7A82]">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => updateDraftItem(modalTab, idx, e.target.value)}
                    placeholder={modalTab === 'km' ? `សារទី ${idx + 1}` : `Message ${idx + 1}`}
                    className="flex-1 rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                    required
                  />
                  {draftMessages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDraftItem(modalTab, idx)}
                      className="cursor-pointer rounded-lg p-2 text-[#9E2A3B] hover:bg-[#FBE8EC]"
                      aria-label="Remove message"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setDraftNotice({
                      en: [...DEFAULT_NOTICE.en],
                      km: [...DEFAULT_NOTICE.km],
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EADCE2] px-3.5 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
                >
                  <RotateCcw size={13} />
                  <span>{isKm ? 'កំណត់ដើមវិញ' : 'Reset Default'}</span>
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSlideModalOpen(false)}
                    className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
                  >
                    {isKm ? 'បោះបង់' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-[#C96A88] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A84F6B]"
                  >
                    {isKm ? 'រក្សាទុក' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App