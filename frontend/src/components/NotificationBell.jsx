import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  CalendarCheck2,
  CheckCheck,
  CreditCard,
  BedDouble,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const STORAGE_KEY = 'lotus_pavilion_notifications_v1'

const INITIAL_NOTIFICATIONS = [
  {
    id: 'NTF-1',
    type: 'booking',
    titleEn: 'New Reservation Confirmed',
    titleKm: 'ការកក់ថ្មីត្រូវបានបញ្ជាក់',
    msgEn: 'Booking #BK-1042 for Lotus Deluxe (2 nights).',
    msgKm: 'ការកក់ #BK-1042 សម្រាប់បន្ទប់ផ្កាឈូក Deluxe (២ យប់)។',
    timeEn: '5m ago',
    timeKm: '៥ នាទីមុន',
    read: false,
    to: '/bookings',
  },
  {
    id: 'NTF-2',
    type: 'payment',
    titleEn: 'Pending KHQR Payment',
    titleKm: 'រង់ចាំការទូទាត់ KHQR',
    msgEn: '$150.00 balance waiting for desk confirmation.',
    msgKm: 'នៅខ្វះ $150.00 រង់ចាំការបញ្ជាក់នៅតុទទួលភ្ញៀវ។',
    timeEn: '22m ago',
    timeKm: '២២ នាទីមុន',
    read: false,
    to: '/payments',
  },
  {
    id: 'NTF-3',
    type: 'room',
    titleEn: 'Check-In Due Today',
    titleKm: 'ភ្ញៀវចូលស្នាក់នៅថ្ងៃនេះ',
    msgEn: 'Royal Twin Room 204 arrives at 2:00 PM.',
    msgKm: 'បន្ទប់ភ្លោះ Royal 204 ចូលម៉ោង ២:០០ រសៀល។',
    timeEn: '1h ago',
    timeKm: '១ ម៉ោងមុន',
    read: false,
    to: '/pavilions',
  },
  {
    id: 'NTF-4',
    type: 'service',
    titleEn: 'Airport Pickup Requested',
    titleKm: 'មានសំណើទទួលពីព្រលានយន្តហោះ',
    msgEn: 'SRV-1 added to Booking #BK-1039.',
    msgKm: 'បានបន្ថែម SRV-1 ទៅការកក់ #BK-1039។',
    timeEn: '3h ago',
    timeKm: '៣ ម៉ោងមុន',
    read: true,
    to: '/services',
  },
]

const ICON_MAP = {
  booking: { icon: CalendarCheck2, bg: 'bg-[#F4DCE3]', color: 'text-[#A84F6B]' },
  payment: { icon: CreditCard, bg: 'bg-[#FDF3E3]', color: 'text-[#8A5A14]' },
  room: { icon: BedDouble, bg: 'bg-[#E6F4EE]', color: 'text-[#1F6E54]' },
  service: { icon: Sparkles, bg: 'bg-[#F5F2F4]', color: 'text-[#6E5F66]' },
}

function loadNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_NOTIFICATIONS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : INITIAL_NOTIFICATIONS
  } catch {
    return INITIAL_NOTIFICATIONS
  }
}

function NotificationBell() {
  const { lang } = useLanguage()
  const isKm = lang === 'km'
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(loadNotifications)
  const ref = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage errors
    }
  }, [items])

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read).length,
    [items]
  )

  const handleOpenItem = (item) => {
    setItems((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    )
    setOpen(false)
    if (item.to) navigate(item.to)
  }

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const clearAll = () => {
    setItems([])
  }

  return (
    <div ref={ref} className="relative">
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={isKm ? 'ការជូនដំណឹង' : 'Notifications'}
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EADCE2] bg-white text-[#6E5F66] transition-colors hover:bg-[#FDF9FA] hover:text-[#A84F6B]"
      >
        <Bell size={17} strokeWidth={1.9} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B45373] px-1 text-[10px] font-bold tabular-nums text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#EADCE2] bg-white shadow-xl sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#EADCE2] px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-[#2A2226]">
                {isKm ? 'ការជូនដំណឹង' : 'Notifications'}
              </h3>
              <p className="text-[11px] text-[#8E7A82]">
                {unreadCount > 0
                  ? isKm
                    ? `មិនទាន់អាន ${unreadCount}`
                    : `${unreadCount} unread`
                  : isKm
                    ? 'អានរួចអស់ហើយ'
                    : 'All caught up'}
              </p>
            </div>

            {items.length > 0 && (
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    title={isKm ? 'សម្គាល់ថាអានរួច' : 'Mark all read'}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#A84F6B] hover:bg-[#FAF7F8]"
                  >
                    <CheckCheck size={13} />
                    <span>{isKm ? 'អានរួច' : 'Read all'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearAll}
                  title={isKm ? 'សម្អាត' : 'Clear all'}
                  className="cursor-pointer rounded-lg p-1.5 text-[#8E7A82] hover:bg-[#FBE8EC] hover:text-[#9E2A3B]"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 divide-y divide-[#EADCE2]/70 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-[#8E7A82]">
                {isKm ? 'មិនមានការជូនដំណឹងទេ' : 'No notifications'}
              </div>
            ) : (
              items.map((item) => {
                const meta = ICON_MAP[item.type] || ICON_MAP.booking
                const Icon = meta.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenItem(item)}
                    className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FDF9FA] ${
                      item.read ? 'bg-white' : 'bg-[#FAF7F8]/80'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}
                    >
                      <Icon size={15} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`truncate text-xs ${
                            item.read
                              ? 'font-medium text-[#2A2226]'
                              : 'font-bold text-[#2A2226]'
                          }`}
                        >
                          {isKm ? item.titleKm : item.titleEn}
                        </p>
                        <span className="shrink-0 text-[10px] text-[#8E7A82]">
                          {isKm ? item.timeKm : item.timeEn}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#6E5F66]">
                        {isKm ? item.msgKm : item.msgEn}
                      </p>
                    </div>

                    {!item.read && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#C96A88]" />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell