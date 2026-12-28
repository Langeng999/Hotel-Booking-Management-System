import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  CalendarDays,
  Table as TableIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react'
import NewReservationModal from '../components/NewReservationModal'
import { useLanguage } from '../context/LanguageContext'
import {
  getCambodiaHolidaysForYear,
  getHolidayLabel,
} from '../data/cambodiaHolidays'

const TODAY_ISO = '2026-12-27'

const INITIAL_RESERVATIONS = [
  {
    id: 'RES-101',
    guest: 'Sok Dara',
    phone: '+855 12 345 678',
    rooms: 'Rm 101',
    roomIds: [1],
    checkIn: '2026-12-26',
    checkOut: '2026-12-29',
    status: 'Checked-in',
    total: 225,
    paid: 225,
  },
  {
    id: 'RES-102',
    guest: 'Elena Rostova',
    phone: '+855 77 321 904',
    rooms: 'Rm 201',
    roomIds: [2],
    checkIn: '2026-12-27',
    checkOut: '2026-12-29',
    status: 'Checked-in',
    total: 240,
    paid: 240,
  },
  {
    id: 'RES-103',
    guest: 'Bopha Meas',
    phone: '+855 96 555 210',
    rooms: 'Rm 301, 102',
    roomIds: [3, 4],
    checkIn: '2026-12-27',
    checkOut: '2026-12-30',
    status: 'Confirmed',
    total: 450,
    paid: 150,
  },
  {
    id: 'RES-104',
    guest: 'Marcus Chen',
    phone: '+855 10 888 432',
    rooms: 'Rm 104',
    roomIds: [4],
    checkIn: '2026-12-25',
    checkOut: '2026-12-27',
    status: 'Checked-out',
    total: 290,
    paid: 290,
  },
  {
    id: 'RES-105',
    guest: 'Chan Lina',
    phone: '+855 89 441 920',
    rooms: 'Rm 103',
    roomIds: [3],
    checkIn: '2026-12-29',
    checkOut: '2026-12-31',
    status: 'Pending',
    total: 170,
    paid: 0,
  },
]

const STATUS_TABS = [
  'All',
  'Confirmed',
  'Checked-in',
  'Checked-out',
  'Pending',
  'Cancelled',
]

const STATUS_STYLE = {
  'Checked-in': 'border-[#CFE3F7] bg-[#EEF6FD] text-[#2563EB]',
  Confirmed: 'border-[#C5E5D6] bg-[#E6F4EE] text-[#1F6E54]',
  'Checked-out': 'border-[#E2D8DD] bg-[#F5F2F4] text-[#6E5F66]',
  Pending: 'border-[#F2DCB8] bg-[#FDF3E3] text-[#8A5A14]',
  Cancelled: 'border-[#F1C6CE] bg-[#FBE8EC] text-[#9E2A3B]',
}

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_KM = ['អាទិត្យ', 'ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍']

function toIsoDate(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

function getPaymentKey(total, paid) {
  if (paid >= total && total > 0) {
    return { key: 'Paid', cls: 'bg-[#E6F4EE] text-[#1F6E54]' }
  }
  if (paid > 0) {
    return { key: 'Partial', cls: 'bg-[#FDF3E3] text-[#8A5A14]' }
  }
  return { key: 'Unpaid', cls: 'bg-[#FBE8EC] text-[#9E2A3B]' }
}

function Bookings() {
  const { lang, t } = useLanguage()
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [viewMode, setViewMode] = useState('calendar')
  const [calMonth, setCalMonth] = useState(() => new Date(2026, 11, 1))
  const [selectedDayIso, setSelectedDayIso] = useState(TODAY_ISO)
  const [activeBooking, setActiveBooking] = useState(null)
  const [isNewOpen, setIsNewOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reservations.filter((row) => {
      const matchesStatus = statusFilter === 'All' || row.status === statusFilter
      const matchesQuery =
        !q ||
        row.id.toLowerCase().includes(q) ||
        row.guest.toLowerCase().includes(q) ||
        row.rooms.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [reservations, search, statusFilter])

  const year = calMonth.getFullYear()
  const month = calMonth.getMonth()
  const firstDayOffset = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthLabel = calMonth.toLocaleDateString(
    lang === 'km' ? 'km-KH' : 'en-US',
    { month: 'long', year: 'numeric' }
  )

  const weekdays = lang === 'km' ? WEEKDAYS_KM : WEEKDAYS_EN

  const calendarCells = useMemo(() => {
    const cells = []
    for (let i = 0; i < firstDayOffset; i += 1) {
      cells.push({
        key: `empty-${i}`,
        day: null,
        iso: null,
        bookings: [],
        holiday: null,
      })
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(year, month, day)
      const dayBookings = filtered.filter(
        (r) => r.checkIn <= iso && iso <= r.checkOut && r.status !== 'Cancelled'
      )
      cells.push({
        key: `day-${day}`,
        day,
        iso,
        bookings: dayBookings,
        holiday: getHolidayLabel(iso, lang),
      })
    }
    return cells
  }, [firstDayOffset, daysInMonth, year, month, filtered, lang])

  const monthHolidays = useMemo(() => {
    const yearHolidays = getCambodiaHolidaysForYear(year) || {}
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`
    return Object.keys(yearHolidays)
      .filter((date) => date.startsWith(prefix))
      .sort()
      .map((date) => [date, getHolidayLabel(date, lang)])
      .filter(([, label]) => Boolean(label))
  }, [year, month, lang])

  const selectedDayBookings = useMemo(() => {
    if (!selectedDayIso) return []
    return filtered.filter(
      (r) =>
        r.checkIn <= selectedDayIso &&
        selectedDayIso <= r.checkOut &&
        r.status !== 'Cancelled'
    )
  }, [filtered, selectedDayIso])

  const selectedHoliday = selectedDayIso
    ? getHolidayLabel(selectedDayIso, lang)
    : null

  const updateStatus = (id, nextStatus) => {
    setReservations((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: nextStatus } : row))
    )
    setActiveBooking((prev) =>
      prev && prev.id === id ? { ...prev, status: nextStatus } : prev
    )
  }

  const handleSaveReservation = (payload) => {
    const nextNum = 101 + reservations.length
    const newRow = {
      id: `RES-${nextNum}`,
      guest: payload.GuestName || `Guest #${payload.GuestID}`,
      phone: lang === 'km' ? 'តុទទួលភ្ញៀវ' : 'Front Desk',
      rooms: payload.RoomSummary || `${payload.RoomIDs.length} Rm`,
      roomIds: payload.RoomIDs,
      checkIn: payload.CheckInDate,
      checkOut: payload.CheckOutDate,
      status: 'Confirmed',
      total: payload.TotalAmount || 0,
      paid: 0,
    }
    setReservations((prev) => [newRow, ...prev])
  }

  return (
    <div className="bg-[#FAF7F8] px-6 py-6 text-[#2A2226] lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {t('bookings')}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {t('bookingsSubtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-[#EADCE2] bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'calendar'
                    ? 'bg-[#F4DCE3] text-[#A84F6B]'
                    : 'text-[#6E5F66] hover:text-[#2A2226]'
                }`}
              >
                <CalendarDays size={14} />
                <span>{t('calendar')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#F4DCE3] text-[#A84F6B]'
                    : 'text-[#6E5F66] hover:text-[#2A2226]'
                }`}
              >
                <TableIcon size={14} />
                <span>{t('table')}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsNewOpen(true)}
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#B45373] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#993E5C]"
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>{t('newReservation')}</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EADCE2] bg-white p-4 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8E7A82]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] py-2 pr-4 pl-10 text-sm text-[#2A2226] outline-none placeholder:text-[#8E7A82] focus:border-[#C96A88] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === tab
                    ? 'bg-[#F4DCE3] text-[#A84F6B]'
                    : 'text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#2A2226]'
                }`}
              >
                {t(tab)}
              </button>
            ))}
          </div>
        </div>

        {viewMode === 'calendar' ? (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
            <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADCE2] px-6 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-serif text-2xl font-bold text-[#2A2226]">
                    {monthLabel}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6CEB5] bg-[#FDF3E3] px-3 py-1 text-[11px] font-semibold text-[#8A5A14]">
                    <Sparkles size={12} />
                    {t('cambodiaHolidays')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCalMonth(new Date(year, month - 1, 1))}
                    className="cursor-pointer rounded-xl border border-[#EADCE2] p-2 text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#A84F6B]"
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCalMonth(new Date(2026, 11, 1))
                      setSelectedDayIso(TODAY_ISO)
                    }}
                    className="cursor-pointer rounded-xl border border-[#EADCE2] px-3 py-1.5 text-xs font-semibold text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#A84F6B]"
                  >
                    {t('today')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalMonth(new Date(year, month + 1, 1))}
                    className="cursor-pointer rounded-xl border border-[#EADCE2] p-2 text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#A84F6B]"
                    aria-label="Next month"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 border-b border-[#EADCE2] bg-[#FAF7F8]/70 text-center text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                {weekdays.map((dayName) => (
                  <div key={dayName} className="py-3">
                    {dayName}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-[#EADCE2]/70">
                {calendarCells.map((cell) => {
                  if (!cell.day) {
                    return (
                      <div
                        key={cell.key}
                        className="min-h-[128px] bg-[#FAF7F8]/40 p-2"
                      />
                    )
                  }

                  const isSelected = cell.iso === selectedDayIso
                  const isToday = cell.iso === TODAY_ISO

                  return (
                    <div
                      key={cell.key}
                      onClick={() => setSelectedDayIso(cell.iso)}
                      className={`min-h-[128px] cursor-pointer p-2 transition-colors ${
                        isSelected
                          ? 'bg-[#F4DCE3]/35'
                          : cell.holiday
                            ? 'bg-[#FDF9F3] hover:bg-[#FDF3E3]/55'
                            : 'bg-white hover:bg-[#FDF9FA]'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                            isToday
                              ? 'bg-[#C96A88] text-white'
                              : isSelected
                                ? 'bg-[#F4DCE3] text-[#A84F6B]'
                                : 'text-[#2A2226]'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {cell.bookings.length > 0 && (
                          <span className="text-[10px] font-semibold text-[#8E7A82]">
                            {cell.bookings.length}
                          </span>
                        )}
                      </div>

                      {cell.holiday && (
                        <div
                          title={cell.holiday}
                          className="mb-1 truncate rounded-md border border-[#E6CEB5] bg-[#FDF3E3] px-1.5 py-0.5 text-[10.5px] leading-snug font-semibold text-[#8A5A14]"
                        >
                          KH • {cell.holiday}
                        </div>
                      )}

                      <div className="space-y-1">
                        {cell.bookings.slice(0, 2).map((booking) => (
                          <button
                            key={booking.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setActiveBooking(booking)
                            }}
                            className={`block w-full cursor-pointer truncate rounded-md border px-1.5 py-0.5 text-left text-[10.5px] leading-snug font-semibold ${
                              STATUS_STYLE[booking.status] ||
                              'border-[#EADCE2] bg-[#FAF7F8] text-[#2A2226]'
                            }`}
                          >
                            {booking.rooms} • {booking.guest}
                          </button>
                        ))}
                        {cell.bookings.length > 2 && (
                          <p className="px-1 text-[10px] font-medium text-[#8E7A82]">
                            +{cell.bookings.length - 2}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <div className="space-y-5">
              <aside className="rounded-2xl border border-[#EADCE2] bg-white p-5">
                <div className="flex items-center justify-between border-b border-[#EADCE2] pb-3">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#C89B7B] uppercase">
                      {t('selectedDate')}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-[#2A2226]">
                      {selectedDayIso}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNewOpen(true)}
                    className="cursor-pointer rounded-xl bg-[#F4DCE3] px-3 py-1.5 text-xs font-semibold text-[#A84F6B] hover:bg-[#C96A88] hover:text-white"
                  >
                    {t('book')}
                  </button>
                </div>

                {selectedHoliday && (
                  <div className="mt-3 rounded-xl border border-[#E6CEB5] bg-[#FDF3E3] px-3.5 py-2.5 text-xs">
                    <p className="text-[10px] font-bold tracking-[0.12em] text-[#9A6B4C] uppercase">
                      {t('cambodiaPublicHoliday')}
                    </p>
                    <p className="mt-0.5 leading-snug font-semibold text-[#2A2226]">
                      {selectedHoliday}
                    </p>
                  </div>
                )}

                <div className="mt-4 space-y-3">
                  {selectedDayBookings.length === 0 ? (
                    <p className="py-5 text-center text-xs text-[#6E5F66]">
                      {t('noActiveResDate')}
                    </p>
                  ) : (
                    selectedDayBookings.map((row) => (
                      <div
                        key={row.id}
                        onClick={() => setActiveBooking(row)}
                        className="cursor-pointer rounded-xl border border-[#EADCE2] bg-[#FDF9FA] p-3.5 transition-colors hover:border-[#C96A88]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#A84F6B]">
                            {row.id}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10.5px] leading-snug font-semibold ${
                              STATUS_STYLE[row.status]
                            }`}
                          >
                            {t(row.status)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#2A2226]">
                          {row.guest}
                        </p>
                        <p className="text-xs text-[#6E5F66]">{row.rooms}</p>
                        <p className="mt-1.5 text-[11px] tabular-nums text-[#8E7A82]">
                          {row.checkIn} → {row.checkOut}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </aside>

              <aside className="rounded-2xl border border-[#EADCE2] bg-white p-5">
                <h3 className="font-serif text-lg font-bold text-[#2A2226]">
                  {monthLabel} {t('holidaysSuffix')}
                </h3>
                <div className="mt-3 space-y-2">
                  {monthHolidays.length === 0 ? (
                    <p className="text-xs text-[#6E5F66]">
                      {t('noHolidaysMonth')}
                    </p>
                  ) : (
                    monthHolidays.map(([date, name]) => (
                      <button
                        key={date}
                        type="button"
                        onClick={() => setSelectedDayIso(date)}
                        className="flex w-full cursor-pointer items-start justify-between gap-2 rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-left transition-colors hover:border-[#C89B7B]"
                      >
                        <span className="text-xs leading-snug font-medium text-[#2A2226]">
                          {name}
                        </span>
                        <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[#9A6B4C]">
                          {date.slice(5)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </aside>
            </div>
          </div>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white">
            <div className="flex items-center justify-between border-b border-[#EADCE2] px-6 py-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
                <CalendarDays size={16} className="text-[#C96A88]" />
                <span>{t('bookings')}</span>
              </div>
              <span className="rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-3 py-1 text-xs font-medium text-[#6E5F66]">
                {filtered.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EADCE2] bg-[#FAF7F8]/70 text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                    <th className="px-6 py-3.5">{t('resId')}</th>
                    <th className="px-6 py-3.5">{t('guest')}</th>
                    <th className="px-6 py-3.5">{t('rooms')}</th>
                    <th className="px-6 py-3.5">{t('checkIn')}</th>
                    <th className="px-6 py-3.5">{t('checkOut')}</th>
                    <th className="px-6 py-3.5">{t('payment')}</th>
                    <th className="px-6 py-3.5">{t('status')}</th>
                    <th className="px-6 py-3.5 text-right">{t('actions')}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EADCE2]/70">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-6 py-10 text-center text-sm text-[#6E5F66]"
                      >
                        {t('noActiveResDate')}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => {
                      const payment = getPaymentKey(row.total, row.paid)

                      return (
                        <tr
                          key={row.id}
                          className="transition-colors hover:bg-[#FDF9FA]"
                        >
                          <td className="px-6 py-4 font-semibold text-[#A84F6B]">
                            {row.id}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-[#2A2226]">
                              {row.guest}
                            </p>
                            <p className="text-xs text-[#8E7A82]">{row.phone}</p>
                          </td>
                          <td className="px-6 py-4 text-[#6E5F66]">
                            {row.rooms}
                          </td>
                          <td className="px-6 py-4 tabular-nums text-[#6E5F66]">
                            {row.checkIn}
                          </td>
                          <td className="px-6 py-4 tabular-nums text-[#6E5F66]">
                            {row.checkOut}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${payment.cls}`}
                            >
                              {t(payment.key)}
                            </span>
                            <p className="mt-1 text-[11px] tabular-nums text-[#8E7A82]">
                              ${row.paid} / ${row.total}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                                STATUS_STYLE[row.status] ||
                                'border-[#EADCE2] bg-[#FAF7F8] text-[#6E5F66]'
                              }`}
                            >
                              {t(row.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {(row.status === 'Confirmed' ||
                                row.status === 'Pending') && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateStatus(row.id, 'Checked-in')
                                  }
                                  className="cursor-pointer rounded-lg bg-[#C96A88] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#A84F6B]"
                                >
                                  {t('checkInBtn')}
                                </button>
                              )}
                              {row.status === 'Checked-in' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateStatus(row.id, 'Checked-out')
                                  }
                                  className="cursor-pointer rounded-lg border border-[#EADCE2] bg-white px-2.5 py-1 text-xs font-semibold text-[#2A2226] hover:bg-[#FAF7F8]"
                                >
                                  {t('checkOutBtn')}
                                </button>
                              )}
                              {(row.status === 'Confirmed' ||
                                row.status === 'Pending') && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateStatus(row.id, 'Cancelled')
                                  }
                                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[#9E2A3B] hover:bg-[#FBE8EC]"
                                >
                                  {t('cancelBtn')}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {activeBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-[#A84F6B]">
                  {activeBooking.id}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#2A2226]">
                  {activeBooking.guest}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="cursor-pointer rounded-lg p-1 text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-sm text-[#6E5F66]">
              <p>
                <strong className="text-[#2A2226]">{t('rooms')}:</strong>{' '}
                {activeBooking.rooms}
              </p>
              <p>
                <strong className="text-[#2A2226]">
                  {t('checkIn')} → {t('checkOut')}:
                </strong>{' '}
                {activeBooking.checkIn} → {activeBooking.checkOut}
              </p>
              <p>
                <strong className="text-[#2A2226]">{t('status')}:</strong>{' '}
                {t(activeBooking.status)}
              </p>
              <p>
                <strong className="text-[#2A2226]">{t('payment')}:</strong> $
                {activeBooking.paid} / ${activeBooking.total}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              {activeBooking.status !== 'Checked-in' &&
                activeBooking.status !== 'Checked-out' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(activeBooking.id, 'Checked-in')}
                    className="cursor-pointer rounded-xl bg-[#C96A88] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A84F6B]"
                  >
                    {t('checkInBtn')}
                  </button>
                )}
              {activeBooking.status === 'Checked-in' && (
                <button
                  type="button"
                  onClick={() => updateStatus(activeBooking.id, 'Checked-out')}
                  className="cursor-pointer rounded-xl border border-[#EADCE2] bg-white px-4 py-2 text-xs font-semibold text-[#2A2226] hover:bg-[#FAF7F8]"
                >
                  {t('checkOutBtn')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                {t('closeBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      <NewReservationModal
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        onSave={handleSaveReservation}
      />
    </div>
  )
}

export default Bookings