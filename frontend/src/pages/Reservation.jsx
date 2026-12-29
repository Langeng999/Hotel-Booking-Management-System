import { useEffect, useState } from 'react'
import { Calendar } from 'lucide-react'
import { reservationsApi, servicesApi } from '../api/client'
import NewReservationModal from '../components/NewReservationModal'
import ReservationCalendarModal from '../components/ReservationCalendarModal'

const API_ORIGIN = 'http://localhost:8000'
const FALLBACK_SERVICE_IMAGE =
  'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=200&q=80'

export default function Reservations() {
  const [reservations, setReservations] = useState([])
  const [services, setServices] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  async function loadData() {
    const [resList, svcList] = await Promise.all([
      reservationsApi.list(),
      servicesApi.list(),
    ])

    setReservations(resList?.data ?? [])

    const rows = svcList?.data ?? []
    const mappedServices = rows.map((s) => ({
      ServiceID: s.service_id,
      ServiceName: s.service_name,
      Price: Number(s.price),
      ImageURL: s.image_path
        ? s.image_path.startsWith('http')
          ? s.image_path
          : `${API_ORIGIN}/${s.image_path.replace(/^\/+/, '')}`
        : FALLBACK_SERVICE_IMAGE,
    }))
    setServices(mappedServices)
  }

  useEffect(() => {
    loadData()
  }, [])

  async function handleSaveReservation(payload) {
    await reservationsApi.create(payload)
    await loadData()
  }

  async function handleStatusChange(reservationId, status) {
    await reservationsApi.updateStatus(reservationId, status)
    await loadData()
  }

  const existingReservations = reservations.flatMap((r) =>
    (r.rooms ?? []).map((room) => ({
      ReservationID: r.booking_code || `RES-${r.reservation_id}`,
      RoomID: room.room_id,
      CheckInDate: r.check_in,
      CheckOutDate: r.check_out,
      Status: r.status,
    }))
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="cursor-pointer rounded-xl bg-[#C96A88] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A84F6B]"
        >
          New Reservation
        </button>

        <button
          type="button"
          onClick={() => setIsCalendarOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#EADCE2] bg-white px-4 py-2 text-sm font-semibold text-[#2A2226] hover:border-[#C96A88]"
        >
          <Calendar size={16} className="text-[#C96A88]" />
          Calendar View
        </button>
      </div>

      <NewReservationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveReservation}
        services={services}
        existingReservations={existingReservations}
      />

      <ReservationCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        reservations={reservations}
        onSelectStatus={handleStatusChange}
      />
    </div>
  )
}