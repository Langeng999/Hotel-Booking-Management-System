import { useEffect, useMemo, useState } from 'react'
import { X, AlertTriangle, Plus, Check } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const SAMPLE_GUESTS = [
  { GuestID: 1, GuestName: 'Elena Rostova', PhoneNumber: '+855 77 321 904' },
  { GuestID: 2, GuestName: 'Sok Dara', PhoneNumber: '+855 12 345 678' },
  { GuestID: 3, GuestName: 'Chan Lina', PhoneNumber: '+855 96 555 210' },
]

const SAMPLE_ROOMS = [
  {
    RoomID: 1,
    RoomNumber: '101',
    RoomType: 'Lotus Deluxe',
    Floor: 1,
    Rate: 75,
    ImageURL:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=300&q=80',
  },
  {
    RoomID: 2,
    RoomNumber: '102',
    RoomType: 'Lotus Deluxe',
    Floor: 1,
    Rate: 75,
    ImageURL:
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=300&q=80',
  },
  {
    RoomID: 3,
    RoomNumber: '103',
    RoomType: 'Royal Twin',
    Floor: 1,
    Rate: 85,
    ImageURL:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=300&q=80',
  },
  {
    RoomID: 4,
    RoomNumber: '104',
    RoomType: 'Royal Twin',
    Floor: 1,
    Rate: 85,
    ImageURL:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=300&q=80',
  },
]

const SAMPLE_SERVICES = [
  {
    ServiceID: 1,
    ServiceName: 'Airport Pickup',
    ServiceNameKm: 'សេវាទទួលនៅព្រលានយន្តហោះ',
    Price: 25,
    ImageURL:
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=200&q=80',
  },
  {
    ServiceID: 2,
    ServiceName: 'Breakfast Buffet',
    ServiceNameKm: 'អាហារពេលព្រឹកប៊ូហ្វេ',
    Price: 15,
    ImageURL:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=200&q=80',
  },
  {
    ServiceID: 3,
    ServiceName: 'Khmer Spa Massage',
    ServiceNameKm: 'ម៉ាស្សាស្ប៉ាខ្មែរ',
    Price: 40,
    ImageURL:
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=200&q=80',
  },
]

const SAMPLE_EXISTING = [
  {
    ReservationID: 'RES-101',
    RoomID: 1,
    CheckInDate: '2026-12-26',
    CheckOutDate: '2026-12-29',
    Status: 'Confirmed',
  },
  {
    ReservationID: 'RES-103',
    RoomID: 2,
    CheckInDate: '2026-12-27',
    CheckOutDate: '2026-12-29',
    Status: 'Checked-in',
  },
]

function getOverlap(existingReservations, roomId, checkIn, checkOut) {
  if (!checkIn || !checkOut) return null
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  if (!(end > start)) return null

  return (
    existingReservations.find((r) => {
      if (Number(r.RoomID) !== Number(roomId)) return false
      const s = String(r.Status || r.status || '').toLowerCase()
      if (s === 'cancelled' || s === 'checked-out' || s === 'checked_out') return false
      return new Date(r.CheckInDate) < end && new Date(r.CheckOutDate) > start
    }) || null
  )
}

function NewReservationModal({
  isOpen,
  onClose,
  onSave,
  guests = SAMPLE_GUESTS,
  rooms = SAMPLE_ROOMS,
  services = SAMPLE_SERVICES,
  existingReservations = SAMPLE_EXISTING,
}) {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const [guestList, setGuestList] = useState(guests)
  const [guestId, setGuestId] = useState(guests[0]?.GuestID || '')
  const [checkIn, setCheckIn] = useState('2026-12-28')
  const [checkOut, setCheckOut] = useState('2026-12-30')
  const [selectedRooms, setSelectedRooms] = useState([])
  const [selectedServices, setSelectedServices] = useState({})

  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [newGuestName, setNewGuestName] = useState('')
  const [newGuestPhone, setNewGuestPhone] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    setGuestList(guests)
    if (guests.length > 0 && !guestId) {
      setGuestId(guests[0].GuestID)
    }
  }, [guests, guestId])

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0
    const diff =
      (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)
    return diff > 0 ? Math.round(diff) : 0
  }, [checkIn, checkOut])

  const invalidDates = Boolean(checkIn && checkOut && nights <= 0)

  const roomOverlaps = useMemo(() => {
    const map = {}
    rooms.forEach((room) => {
      map[room.RoomID] = getOverlap(
        existingReservations,
        room.RoomID,
        checkIn,
        checkOut
      )
    })
    return map
  }, [rooms, existingReservations, checkIn, checkOut])

  const totalRoomCost = useMemo(() => {
    return selectedRooms.reduce((sum, roomId) => {
      const room = rooms.find((r) => r.RoomID === roomId)
      return sum + (room ? room.Rate * Math.max(nights, 1) : 0)
    }, 0)
  }, [selectedRooms, rooms, nights])

  const totalServiceCost = useMemo(() => {
    return Object.entries(selectedServices).reduce((sum, [serviceId, qty]) => {
      const service = services.find((s) => s.ServiceID === Number(serviceId))
      return sum + (service ? service.Price * Number(qty || 1) : 0)
    }, 0)
  }, [selectedServices, services])

  const toggleRoom = (roomId) => {
    if (roomOverlaps[roomId]) return
    setSelectedRooms((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    )
  }

  const toggleService = (serviceId) => {
    setSelectedServices((prev) => {
      const next = { ...prev }
      if (next[serviceId]) {
        delete next[serviceId]
      } else {
        next[serviceId] = 1
      }
      return next
    })
  }

  const updateServiceQty = (serviceId, value) => {
    const qty = Math.max(1, Number(value) || 1)
    setSelectedServices((prev) => ({ ...prev, [serviceId]: qty }))
  }

  const handleQuickAddGuest = () => {
    if (!newGuestName.trim()) return
    const created = {
      GuestID: Date.now(),
      GuestName: newGuestName.trim(),
      PhoneNumber: newGuestPhone.trim() || (isKm ? 'គ្មានលេខទូរស័ព្ទ' : 'No phone'),
    }
    setGuestList((prev) => [created, ...prev])
    setGuestId(created.GuestID)
    setNewGuestName('')
    setNewGuestPhone('')
    setShowQuickAdd(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (invalidDates || selectedRooms.length === 0 || !guestId) return

    setSubmitting(true)
    setSubmitError('')

    const guestObj = guestList.find((g) => Number(g.GuestID) === Number(guestId))
    const roomLabels = selectedRooms
      .map((id) => rooms.find((r) => r.RoomID === id)?.RoomNumber)
      .filter(Boolean)
      .map((num) => `Room ${num}`)

    const firstRoom = rooms.find((r) => r.RoomID === selectedRooms[0])

    const payload = {
      guest_id: Number(guestId),
      check_in: checkIn,
      check_out: checkOut,
      room_ids: selectedRooms.map(Number),
      nightly_rate: Number(firstRoom?.Rate ?? 0),
      total_amount: totalRoomCost + totalServiceCost,
      status: 'confirmed',
      notes: Object.entries(selectedServices)
        .map(([id, qty]) => {
          const s = services.find((item) => item.ServiceID === Number(id))
          return s ? `${s.ServiceName} x${qty}` : ''
        })
        .filter(Boolean)
        .join(', '),
      GuestName: guestObj?.GuestName || `Guest #${guestId}`,
      RoomSummary: roomLabels.join(', ') || `${selectedRooms.length} Room(s)`,
    }

    try {
      if (onSave) {
        await onSave(payload)
      }
      setSelectedRooms([])
      setSelectedServices({})
      onClose()
    } catch (err) {
      setSubmitError(err?.message || 'Failed to save reservation.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4 backdrop-blur-[2px]">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#EADCE2] bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#EADCE2] px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl leading-snug font-bold text-[#2A2226]">
              {t('newReservation')}
            </h2>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'ទប់ស្កាត់ការកក់ជាន់គ្នា និង ផ្ទៀងផ្ទាត់កាលបរិច្ឆេទ'
                : 'Enforces double-booking prevention & date validation'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#6E5F66] transition-colors hover:bg-[#FDF9FA] hover:text-[#2A2226]"
            aria-label={t('closeBtn')}
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto px-6 py-5"
        >
          <div className="rounded-xl border border-[#EADCE2] bg-[#FDF9FA] p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#2A2226]">
                {isKm ? '១. ជ្រើសរើសភ្ញៀវ' : '1. Select Guest'}{' '}
                <span className="text-[#8E7A82]">(GuestID)</span>
              </label>
              <button
                type="button"
                onClick={() => setShowQuickAdd((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#A84F6B] hover:text-[#2A2226]"
              >
                <Plus size={14} />
                {isKm ? 'បន្ថែមភ្ញៀវថ្មី' : 'Quick-Add New Guest'}
              </button>
            </div>

            {!showQuickAdd ? (
              <select
                value={guestId}
                onChange={(e) => setGuestId(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EADCE2] bg-white px-3.5 py-2.5 text-sm text-[#2A2226] outline-none focus:border-[#C96A88]"
              >
                {guestList.map((g) => (
                  <option key={g.GuestID} value={g.GuestID}>
                    {g.GuestName} ({g.PhoneNumber})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  type="text"
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder={isKm ? 'ឈ្មោះពេញ' : 'Full name'}
                  className="rounded-xl border border-[#EADCE2] bg-white px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                />
                <input
                  type="text"
                  value={newGuestPhone}
                  onChange={(e) => setNewGuestPhone(e.target.value)}
                  placeholder={isKm ? 'លេខទូរស័ព្ទ (+855 ...)' : 'Phone (+855 ...)'}
                  className="rounded-xl border border-[#EADCE2] bg-white px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                />
                <button
                  type="button"
                  onClick={handleQuickAddGuest}
                  className="cursor-pointer rounded-xl bg-[#C96A88] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A84F6B]"
                >
                  {isKm ? 'បន្ថែម' : 'Add'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2A2226]">
                {t('checkIn')} (CheckInDate) <span className="text-[#C96A88]">*</span>
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value)
                  setSelectedRooms([])
                }}
                required
                className="w-full rounded-xl border border-[#EADCE2] bg-white px-3.5 py-2.5 text-sm text-[#2A2226] outline-none focus:border-[#C96A88]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2A2226]">
                {t('checkOut')} (CheckOutDate) <span className="text-[#C96A88]">*</span>
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => {
                  setCheckOut(e.target.value)
                  setSelectedRooms([])
                }}
                required
                className="w-full rounded-xl border border-[#EADCE2] bg-white px-3.5 py-2.5 text-sm text-[#2A2226] outline-none focus:border-[#C96A88]"
              />
            </div>
          </div>

          {invalidDates && (
            <p className="rounded-lg bg-[#FBE8EC] px-3 py-2 text-xs font-medium text-[#9E2A3B]">
              {isKm
                ? 'ថ្ងៃចាកចេញត្រូវតែធំជាងថ្ងៃចូលស្នាក់នៅ។'
                : 'CheckOutDate must be after CheckInDate.'}
            </p>
          )}

          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#2A2226]">
                {isKm ? '២. ជ្រើសរើសបន្ទប់' : '2. Assign Room(s)'}{' '}
                <span className="text-[#8E7A82]">(ReservationRoom)</span>
              </span>
              <span className="text-[11px] text-[#8E7A82]">
                {isKm
                  ? 'បន្ទប់ជាន់ថ្ងៃត្រូវបានបិទ'
                  : 'Overlapping rooms are disabled'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {rooms.map((room) => {
                const overlap = roomOverlaps[room.RoomID]
                const checked = selectedRooms.includes(room.RoomID)

                return (
                  <button
                    key={room.RoomID}
                    type="button"
                    disabled={Boolean(overlap)}
                    onClick={() => toggleRoom(room.RoomID)}
                    className={`flex flex-col gap-2 rounded-xl border p-3 text-left transition-colors ${
                      overlap
                        ? 'cursor-not-allowed border-[#EADCE2] bg-[#FAF7F8] opacity-75'
                        : checked
                          ? 'cursor-pointer border-[#C96A88] bg-[#F4DCE3]/35'
                          : 'cursor-pointer border-[#EADCE2] bg-white hover:border-[#C96A88]/60'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#C96A88] bg-[#C96A88] text-white'
                            : 'border-[#D5C3CB] bg-white'
                        }`}
                      >
                        {checked && <Check size={11} strokeWidth={3} />}
                      </div>

                      <img
                        src={room.ImageURL}
                        alt={`Room ${room.RoomNumber}`}
                        className="h-11 w-11 shrink-0 rounded-lg object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#2A2226]">
                            {isKm ? `បន្ទប់ ${room.RoomNumber}` : `Room ${room.RoomNumber}`}
                          </span>
                          <span className="text-xs font-semibold text-[#6E5F66]">
                            ${room.Rate}/{isKm ? 'យប់' : 'nt'}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-[#8E7A82]">
                          {room.RoomType} •{' '}
                          {isKm ? `ជាន់ទី ${room.Floor}` : `Floor ${room.Floor}`}
                        </p>
                      </div>
                    </div>

                    {overlap && (
                      <div className="flex items-start gap-1.5 rounded-lg bg-[#FBE8EC] px-2.5 py-1.5 text-[10.5px] leading-snug font-medium text-[#9E2A3B]">
                        <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                        <span>
                          {isKm ? 'ជាន់គ្នា៖' : 'Overlap:'} {overlap.ReservationID} (
                          {overlap.CheckInDate} – {overlap.CheckOutDate})
                        </span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <span className="mb-2.5 block text-xs font-semibold text-[#2A2226]">
              {isKm ? '៣. សេវាកម្មបន្ថែម (ស្រេចចិត្ត)' : '3. Optional Add-on Services'}{' '}
              <span className="text-[#8E7A82]">(ReservationService)</span>
            </span>

            <div className="space-y-2">
              {services.map((service) => {
                const isSelected = Boolean(selectedServices[service.ServiceID])
                const qty = selectedServices[service.ServiceID] || 1
                const serviceLabel =
                  isKm && service.ServiceNameKm
                    ? service.ServiceNameKm
                    : service.ServiceName

                return (
                  <div
                    key={service.ServiceID}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 transition-colors ${
                      isSelected
                        ? 'border-[#C96A88] bg-[#F4DCE3]/25'
                        : 'border-[#EADCE2] bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleService(service.ServiceID)}
                      className="flex flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <div
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isSelected
                            ? 'border-[#C96A88] bg-[#C96A88] text-white'
                            : 'border-[#D5C3CB] bg-white'
                        }`}
                      >
                        {isSelected && <Check size={11} strokeWidth={3} />}
                      </div>

                      <img
                        src={service.ImageURL}
                        alt={serviceLabel}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />

                      <div>
                        <p className="text-sm font-semibold text-[#2A2226]">
                          {serviceLabel}
                        </p>
                        <p className="text-xs font-semibold text-[#C89B7B]">
                          ${service.Price}
                        </p>
                      </div>
                    </button>

                    <input
                      type="number"
                      min={1}
                      value={qty}
                      disabled={!isSelected}
                      onChange={(e) =>
                        updateServiceQty(service.ServiceID, e.target.value)
                      }
                      className="w-16 rounded-lg border border-[#EADCE2] bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-[#2A2226] outline-none disabled:opacity-45"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {submitError && (
            <p className="rounded-lg bg-[#FBE8EC] px-3 py-2 text-xs font-medium text-[#9E2A3B]">
              {submitError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EADCE2] pt-4">
            <div className="text-xs text-[#6E5F66]">
              <span className="font-semibold text-[#2A2226]">
                {selectedRooms.length} {isKm ? 'បន្ទប់' : 'room(s)'}
              </span>{' '}
              - {nights} {isKm ? 'យប់' : 'night(s)'} • {isKm ? 'សរុប៖' : 'Total:'}{' '}
              <span className="text-sm font-bold text-[#A84F6B]">
                ${totalRoomCost + totalServiceCost}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FDF9FA]"
              >
                {t('cancelBtn')}
              </button>
              <button
                type="submit"
                disabled={submitting || invalidDates || selectedRooms.length === 0}
                className="cursor-pointer rounded-xl bg-[#C96A88] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A84F6B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (isKm ? 'កំពុងរក្សាទុក...' : 'Saving...') : t('confirmBtn')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewReservationModal