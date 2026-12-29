import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Users,
  Wallet,
  Building2,
} from 'lucide-react'
import NewReservationModal from '../components/NewReservationModal'
import { useLanguage } from '../context/LanguageContext'
import { getHolidayLabel } from '../data/cambodiaHolidays'

const TODAY_ISO = '2026-12-27'
const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const WEEKDAYS_KM = ['អា', 'ច', 'អ', 'ព', 'ព្រ', 'សុ', 'ស']
const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
]

function toKhmerDigits(value) {
  const digits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']
  return String(value).replace(/\d/g, (d) => digits[Number(d)])
}

export function formatMonthYear(date, lang = 'en') {
  const year = date.getFullYear()
  const month = date.getMonth()
  if (lang === 'km') {
    return `${KHMER_MONTHS[month]} ${toKhmerDigits(year)}`
  }
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const INITIAL_BOOKINGS = [
  {
    id: 'BK001',
    customer: 'Sok Dara',
    pavilion: 'Lotus Pavilion A',
    date: '2026-12-28',
    status: 'Confirmed',
    paymentStatus: 'Paid',
    paymentMethod: 'KHQR',
    amount: 130,
  },
  {
    id: 'BK002',
    customer: 'Chan Lina',
    pavilion: 'Lotus Pavilion B',
    date: '2026-12-29',
    status: 'Pending',
    paymentStatus: 'Pending',
    paymentMethod: 'CASH',
    amount: 220,
  },
  {
    id: 'BK003',
    customer: 'Kim Sopheak',
    pavilion: 'Lotus Pavilion C',
    date: '2026-12-30',
    status: 'Confirmed',
    paymentStatus: 'Paid',
    paymentMethod: 'CARD',
    amount: 110,
  },
]

const INITIAL_ROOMS = [
  { id: 1, code: 'Rm 101', type: 'Deluxe', status: 'Occupied', guest: 'Sok Dara' },
  { id: 2, code: 'Rm 201', type: 'Suite', status: 'Occupied', guest: 'Elena Rostova' },
  { id: 3, code: 'Rm 103', type: 'Standard', status: 'Cleaning', guest: null },
  { id: 4, code: 'Rm 104', type: 'Deluxe', status: 'Available', guest: null },
  { id: 5, code: 'Rm 301', type: 'Pavilion', status: 'Reserved', guest: 'Bopha Meas' },
]

const STATUS_STYLE = {
  Confirmed: 'bg-[#E6F4EE] text-[#1F6E54]',
  Pending: 'bg-[#FDF3E3] text-[#9A6B4C]',
  'Checked-in': 'bg-[#EEF6FD] text-[#2563EB]',
  Cancelled: 'bg-[#FBE8EC] text-[#9E2A3B]',
}

const PAYMENT_STATUS_META = {
  Paid: {
    en: 'Paid',
    km: 'បានទូទាត់',
    style: 'border-[#C5E5D6] bg-[#E6F4EE] text-[#1F6E54]',
  },
  Pending: {
    en: 'Pending',
    km: 'រង់ចាំទូទាត់',
    style: 'border-[#F2DCB8] bg-[#FDF3E3] text-[#9A6B4C]',
  },
  Failed: {
    en: 'Failed',
    km: 'បរាជ័យ',
    style: 'border-[#F3C5CE] bg-[#FBE8EC] text-[#9E2A3B]',
  },
  Refunded: {
    en: 'Refunded',
    km: 'បានសងវិញ',
    style: 'border-[#DCE5F2] bg-[#EEF6FD] text-[#2563EB]',
  },
}

const ROOM_STATUS_META = {
  Available: {
    en: 'Available',
    km: 'ទំនេរ',
    dot: 'bg-[#1F6E54]',
    badge: 'border-[#C5E5D6] bg-[#E6F4EE] text-[#1F6E54]',
  },
  Occupied: {
    en: 'Occupied',
    km: 'កំពុងស្នាក់នៅ',
    dot: 'bg-[#2563EB]',
    badge: 'border-[#CFE3F7] bg-[#EEF6FD] text-[#2563EB]',
  },
  Reserved: {
    en: 'Reserved',
    km: 'បានកក់',
    dot: 'bg-[#C96A88]',
    badge: 'border-[#EADCE2] bg-[#FDF4F6] text-[#A84F6B]',
  },
  Cleaning: {
    en: 'Cleaning',
    km: 'កំពុងសម្អាត',
    dot: 'bg-[#D9822B]',
    badge: 'border-[#F2DCB8] bg-[#FDF3E3] text-[#8A5A14]',
  },
}

function normalizePaymentStatus(status) {
  if (!status) return 'Pending'
  const lower = String(status).toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function Dashboard() {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const [bookings, setBookings] = useState(INITIAL_BOOKINGS)
  const [rooms] = useState(INITIAL_ROOMS)
  const [isNewOpen, setIsNewOpen] = useState(false)
  const [calMonth, setCalMonth] = useState(() => new Date(2026, 11, 1))
  const [selectedIso, setSelectedIso] = useState(TODAY_ISO)

  const year = calMonth.getFullYear()
  const month = calMonth.getMonth()
  const firstOffset = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthLabel = formatMonthYear(calMonth, lang)
  const weekdays = isKm ? WEEKDAYS_KM : WEEKDAYS_EN

  const bookingDates = useMemo(
    () => new Set(bookings.map((b) => b.date)),
    [bookings]
  )

  const roomCounts = useMemo(() => {
    return rooms.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1
      return acc
    }, {})
  }, [rooms])

  const calendarDays = useMemo(() => {
    const cells = []
    for (let i = 0; i < firstOffset; i += 1) {
      cells.push({ key: `e-${i}`, day: null, iso: null })
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = toIsoDate(year, month, d)
      cells.push({
        key: `d-${d}`,
        day: d,
        iso,
        hasBooking: bookingDates.has(iso),
        holiday: getHolidayLabel(iso, lang),
      })
    }
    return cells
  }, [firstOffset, daysInMonth, year, month, bookingDates, lang])

  const handleSaveReservation = (payload) => {
    const nextNum = String(bookings.length + 1).padStart(3, '0')
    setBookings((prev) => [
      {
        id: `BK${nextNum}`,
        customer: payload.GuestName || `Guest #${payload.GuestID}`,
        pavilion: payload.RoomSummary || 'Lotus Pavilion A',
        date: payload.CheckInDate || TODAY_ISO,
        status: 'Confirmed',
        paymentStatus: normalizePaymentStatus(payload.PaymentStatus || 'Pending'),
        paymentMethod: payload.PaymentMethod || 'KHQR',
        amount: Number(payload.TotalAmount) || 0,
      },
      ...prev,
    ])
  }

  const selectedHoliday = selectedIso ? getHolidayLabel(selectedIso, lang) : null

  return (
    <div className="bg-[#FAF7F8] px-6 py-6 text-[#2A2226] lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Welcome + CTA */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {isKm ? 'សូមស្វាគមន៍ អ្នកគ្រប់គ្រង' : 'Welcome back, Admin'}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'នេះជាស្ថានភាពប្រចាំថ្ងៃនៅ Lotus Pavilion'
                : 'Here is what is happening at Lotus Pavilion today.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsNewOpen(true)}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#B45373] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#993E5C]"
          >
            <Plus size={16} strokeWidth={2.4} />
            <span>{isKm ? 'កក់ថ្មី' : 'New Booking'}</span>
            <ArrowUpRight size={15} />
          </button>
        </div>

        {/* Main Grid: KPIs + Right Sidebar (Mini Calendar + Room Status) */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.85fr_1fr]">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start justify-between rounded-2xl border border-[#EADCE2] bg-white p-6">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
                    {isKm ? 'ការកក់សរុប' : 'Total Bookings'}
                  </p>
                  <p className="mt-3 font-serif text-4xl font-bold text-[#2A2226]">
                    {117 + bookings.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4DCE3]/60 p-2.5 text-[#A84F6B]">
                  <CalendarDays size={18} />
                </div>
              </div>

              <div className="flex items-start justify-between rounded-2xl border border-[#EADCE2] bg-white p-6">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
                    {isKm ? 'បន្ទប់ / ភូមិគ្រឹះសរុប' : 'Total Pavilions'}
                  </p>
                  <p className="mt-3 font-serif text-4xl font-bold text-[#2A2226]">
                    12
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7EFE9] p-2.5 text-[#9A6B4C]">
                  <Building2 size={18} />
                </div>
              </div>

              <div className="flex items-start justify-between rounded-2xl border border-[#EADCE2] bg-white p-6">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
                    {isKm ? 'អតិថិជនសរុប' : 'Total Customers'}
                  </p>
                  <p className="mt-3 font-serif text-4xl font-bold text-[#2A2226]">
                    85
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4DCE3]/60 p-2.5 text-[#A84F6B]">
                  <Users size={18} />
                </div>
              </div>

              <div className="flex items-start justify-between rounded-2xl border border-[#EADCE2] bg-white p-6">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
                    {isKm ? 'ចំណូលសរុប' : 'Total Revenue'}
                  </p>
                  <p className="mt-3 font-serif text-4xl font-bold tabular-nums text-[#2A2226]">
                    $4,500
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7EFE9] p-2.5 text-[#9A6B4C]">
                  <Wallet size={18} />
                </div>
              </div>
            </div>

            {/* Recent Bookings + Payment Status */}
            <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white">
              <div className="flex items-center justify-between px-6 pt-5 pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#2A2226]">
                    {isKm ? 'ការកក់ថ្មីៗ' : 'Recent Bookings'}
                  </h2>
                  <p className="text-xs text-[#6E5F66]">
                    {isKm
                      ? 'បញ្ជីការកក់ចុងក្រោយ និងស្ថានភាពទូទាត់'
                      : 'Latest pavilion reservations & payment status'}
                  </p>
                </div>

                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A84F6B] hover:text-[#2A2226]"
                >
                  <span>
                    {isKm ? 'មើលការកក់ទាំងអស់' : 'View all bookings'}
                  </span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-y border-[#EADCE2] bg-[#FAF7F8]/70 text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                      <th className="px-6 py-3">
                        {isKm ? 'លេខកក់' : 'Booking ID'}
                      </th>
                      <th className="px-6 py-3">{t('guest')}</th>
                      <th className="px-6 py-3">{t('pavilions')}</th>
                      <th className="px-6 py-3">
                        {isKm ? 'កាលបរិច្ឆេទ' : 'Date'}
                      </th>
                      <th className="px-6 py-3">
                        {isKm ? 'ស្ថានភាពកក់' : 'Booking Status'}
                      </th>
                      <th className="px-6 py-3">
                        {isKm ? 'ស្ថានភាពទូទាត់' : 'Payment Status'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EADCE2]/70">
                    {bookings.map((row) => {
                      const payKey = normalizePaymentStatus(row.paymentStatus)
                      const payMeta =
                        PAYMENT_STATUS_META[payKey] || PAYMENT_STATUS_META.Pending

                      return (
                        <tr key={row.id} className="hover:bg-[#FDF9FA]">
                          <td className="px-6 py-4 font-medium text-[#6E5F66]">
                            {row.id}
                          </td>
                          <td className="px-6 py-4 font-medium text-[#2A2226]">
                            {row.customer}
                          </td>
                          <td className="px-6 py-4 text-[#6E5F66]">
                            {row.pavilion}
                          </td>
                          <td className="px-6 py-4 tabular-nums text-[#6E5F66]">
                            {row.date}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                                STATUS_STYLE[row.status] ||
                                'bg-[#FAF7F8] text-[#6E5F66]'
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {t(row.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col items-start gap-0.5">
                              <Link
                                to="/payments"
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-opacity hover:opacity-85 ${payMeta.style}`}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                {isKm ? payMeta.km : payMeta.en}
                              </Link>
                              {(row.paymentMethod || row.amount > 0) && (
                                <span className="text-[11px] tabular-nums text-[#8E7A82]">
                                  {row.paymentMethod || ''}
                                  {row.paymentMethod && row.amount > 0 ? ' • ' : ''}
                                  {row.amount > 0 ? `$${Number(row.amount).toFixed(0)}` : ''}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Column: Mini Calendar + Room Status */}
          <div className="space-y-6">
            <aside className="rounded-2xl border border-[#EADCE2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-[#2A2226]">
                  {monthLabel}
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCalMonth(new Date(year, month - 1, 1))}
                    className="cursor-pointer rounded-lg p-1.5 text-[#6E5F66] hover:bg-[#FAF7F8]"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalMonth(new Date(year, month + 1, 1))}
                    className="cursor-pointer rounded-lg p-1.5 text-[#6E5F66] hover:bg-[#FAF7F8]"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-[#8E7A82]">
                {weekdays.map((w) => (
                  <div key={w} className="py-2">
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
                {calendarDays.map((cell) => {
                  if (!cell.day) return <div key={cell.key} className="py-2" />
                  const isToday = cell.iso === TODAY_ISO
                  const isSelected = cell.iso === selectedIso

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() => setSelectedIso(cell.iso)}
                      title={cell.holiday || cell.iso}
                      className={`relative mx-auto flex h-9 w-9 cursor-pointer flex-col items-center justify-center rounded-full font-medium transition-colors ${
                        isToday
                          ? 'bg-[#C96A88] text-white'
                          : isSelected
                            ? 'bg-[#F4DCE3] text-[#A84F6B]'
                            : cell.holiday
                              ? 'bg-[#FDF3E3] text-[#8A5A14]'
                              : 'text-[#2A2226] hover:bg-[#FAF7F8]'
                      }`}
                    >
                      <span>{cell.day}</span>
                      {cell.hasBooking && !isToday && (
                        <span className="h-1 w-1 rounded-full bg-[#C89B7B]" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 flex items-center gap-4 border-t border-[#EADCE2] pt-3 text-[11px] text-[#6E5F66]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#C96A88]" />
                  {t('today')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#C89B7B]" />
                  {isKm ? 'មានការកក់' : 'Has Booking'}
                </span>
              </div>

              {selectedHoliday && (
                <div className="mt-3 rounded-xl border border-[#E6CEB5] bg-[#FDF3E3] px-3 py-2 text-xs text-[#8A5A14]">
                  <p className="font-semibold">{selectedHoliday}</p>
                </div>
              )}
            </aside>

            {/* Room Status Card directly below calendar */}
            <section className="rounded-2xl border border-[#EADCE2] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#EADCE2] pb-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#2A2226]">
                    {isKm ? 'ស្ថានភាពបន្ទប់' : 'Room Status'}
                  </h2>
                  <p className="text-[11px] text-[#6E5F66]">
                    {isKm ? 'ទិដ្ឋភាពបន្ទប់ប្រចាំថ្ងៃ' : 'Live front-desk room state'}
                  </p>
                </div>
                <span className="rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-2.5 py-0.5 text-xs font-semibold text-[#6E5F66]">
                  {rooms.length}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {Object.entries(ROOM_STATUS_META).map(([key, meta]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl border border-[#EADCE2]/80 bg-[#FAF7F8] px-3 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#5B4D54]">
                      <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                      {isKm ? meta.km : meta.en}
                    </span>
                    <span className="font-bold tabular-nums text-[#2A2226]">
                      {roomCounts[key] || 0}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 max-h-56 space-y-2 overflow-y-auto pr-0.5">
                {rooms.map((room) => {
                  const meta =
                    ROOM_STATUS_META[room.status] || ROOM_STATUS_META.Available
                  return (
                    <div
                      key={room.id}
                      className="flex items-center justify-between rounded-xl border border-[#EADCE2]/70 bg-white px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#2A2226]">
                          {room.code}
                        </p>
                        <p className="truncate text-[11px] text-[#6E5F66]">
                          {room.guest || room.type}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${meta.badge}`}
                      >
                        {isKm ? meta.km : meta.en}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      <NewReservationModal
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        onSave={handleSaveReservation}
      />
    </div>
  )
}

export default Dashboard