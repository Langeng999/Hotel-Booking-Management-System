import { useMemo, useState } from 'react'
import { X, ChevronLeft, ChevronRight, Calendar as CalendarIcon, BedDouble, User } from 'lucide-react'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getStatusBadge(status) {
  const s = String(status || '').toLowerCase()
  if (s === 'confirmed') return 'bg-[#E6F4EA] text-[#1E7E34]'
  if (s === 'checked_in' || s === 'checked-in') return 'bg-[#E8F0FE] text-[#1967D2]'
  if (s === 'checked_out' || s === 'checked-out') return 'bg-[#F1F3F4] text-[#5F6368]'
  if (s === 'cancelled') return 'bg-[#FBE8EC] text-[#9E2A3B]'
  return 'bg-[#FDF4E7] text-[#B06D14]'
}

export default function ReservationCalendarModal({
  isOpen,
  onClose,
  reservations = [],
  onSelectStatus,
}) {
  const todayStr = toDateStr(new Date())
  const [viewDate, setViewDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(todayStr)

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []

    for (let i = 0; i < firstDay; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toDateStr(new Date(year, month, d)))
    }
    return cells
  }, [year, month])

  const bookingsByDate = useMemo(() => {
    const map = {}
    reservations.forEach((r) => {
      const start = new Date(`${r.check_in}T00:00:00`)
      const end = new Date(`${r.check_out}T00:00:00`)
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return

      const current = new Date(start)
      while (current < end) {
        const key = toDateStr(current)
        if (!map[key]) map[key] = []
        map[key].push(r)
        current.setDate(current.getDate() + 1)
      }
    })
    return map
  }, [reservations])

  const selectedBookings = bookingsByDate[selectedDate] ?? []

  if (!isOpen) return null

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4 backdrop-blur-[2px]">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#EADCE2] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EADCE2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <CalendarIcon size={20} className="text-[#C96A88]" />
            <div>
              <h2 className="font-serif text-xl font-bold text-[#2A2226]">
                Reservation Calendar
              </h2>
              <p className="text-xs text-[#6E5F66]">
                Click any date to inspect customer bookings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#2A2226]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1.25fr_1fr]">
          <div className="border-b border-[#EADCE2] p-6 md:border-r md:border-b-0">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="cursor-pointer rounded-lg border border-[#EADCE2] p-2 text-[#6E5F66] hover:bg-[#FDF9FA]"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm font-bold text-[#2A2226]">{monthLabel}</span>
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="cursor-pointer rounded-lg border border-[#EADCE2] p-2 text-[#6E5F66] hover:bg-[#FDF9FA]"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#8E7A82]">
              {DAYS.map((day) => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((dateStr, idx) => {
                if (!dateStr) return <div key={`empty-${idx}`} />

                const count = (bookingsByDate[dateStr] ?? []).length
                const isSelected = dateStr === selectedDate
                const isToday = dateStr === todayStr
                const dayNum = Number(dateStr.split('-')[2])

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={`flex h-14 cursor-pointer flex-col items-center justify-between rounded-xl border p-1.5 text-xs transition-colors ${
                      isSelected
                        ? 'border-[#C96A88] bg-[#C96A88] text-white'
                        : count > 0
                          ? 'border-[#E7C2CE] bg-[#FDF4F7] text-[#2A2226] hover:border-[#C96A88]'
                          : 'border-[#EADCE2] bg-white text-[#2A2226] hover:bg-[#FDF9FA]'
                    }`}
                  >
                    <span className={`font-semibold ${isToday && !isSelected ? 'text-[#A84F6B]' : ''}`}>
                      {dayNum}
                    </span>
                    {count > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          isSelected
                            ? 'bg-white/25 text-white'
                            : 'bg-[#C96A88] text-white'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col bg-[#FDF9FA] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#2A2226]">
                  Bookings on {selectedDate}
                </h3>
                <p className="text-xs text-[#8E7A82]">
                  {selectedBookings.length} booking(s)
                </p>
              </div>
            </div>

            {selectedBookings.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#EADCE2] bg-white p-8 text-center">
                <CalendarIcon size={28} className="mb-2 text-[#D5C3CB]" />
                <p className="text-xs font-medium text-[#6E5F66]">
                  No bookings on this date
                </p>
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto pr-1">
                {selectedBookings.map((b) => {
                  const roomText = (b.rooms ?? [])
                    .map((rm) => `Room ${rm.room_number}`)
                    .join(', ')

                  return (
                    <div
                      key={b.reservation_id}
                      className="rounded-xl border border-[#EADCE2] bg-white p-4 shadow-sm"
                    >
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#A84F6B]">
                            {b.booking_code || `RES-${b.reservation_id}`}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#2A2226]">
                            <User size={14} className="text-[#8E7A82]" />
                            {b.guest_name || `Guest #${b.guest_id}`}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadge(b.status)}`}
                        >
                          {String(b.status || '').replace('_', ' ')}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-[#6E5F66]">
                        <p className="flex items-center gap-1.5">
                          <BedDouble size={14} className="text-[#8E7A82]" />
                          {roomText || 'No room assigned'}
                        </p>
                        <p>
                          {b.check_in} → {b.check_out}
                        </p>
                        <p className="font-semibold text-[#2A2226]">
                          Total: ${Number(b.total_amount || 0).toFixed(2)}
                        </p>
                      </div>

                      {onSelectStatus && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#F2E7EC] pt-3">
                          {['confirmed', 'checked_in', 'checked_out', 'cancelled'].map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => onSelectStatus(b.reservation_id, st)}
                                className="cursor-pointer rounded-lg border border-[#EADCE2] px-2.5 py-1 text-[10.5px] font-semibold capitalize text-[#6E5F66] hover:border-[#C96A88] hover:text-[#A84F6B]"
                              >
                                {st.replace('_', ' ')}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}