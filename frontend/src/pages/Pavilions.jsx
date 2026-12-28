import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { Building2, Plus, Search, Sparkles, Wrench, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const DEFAULT_ROOM_IMAGE =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=500&q=80'

const INITIAL_ROOMS = [
  {
    RoomID: 1,
    RoomNumber: '101',
    Floor: 1,
    RoomTypeID: 1,
    RoomType: 'Lotus Deluxe',
    RoomTypeKm: 'បន្ទប់ផ្កាឈូក Deluxe',
    Rate: 75,
    Capacity: 2,
    Status: 'Occupied',
    ImageURL:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 2,
    RoomNumber: '102',
    Floor: 1,
    RoomTypeID: 1,
    RoomType: 'Lotus Deluxe',
    RoomTypeKm: 'បន្ទប់ផ្កាឈូក Deluxe',
    Rate: 75,
    Capacity: 2,
    Status: 'Available',
    ImageURL:
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 3,
    RoomNumber: '103',
    Floor: 1,
    RoomTypeID: 2,
    RoomType: 'Royal Twin',
    RoomTypeKm: 'បន្ទប់ភ្លោះ Royal',
    Rate: 85,
    Capacity: 2,
    Status: 'Cleaning',
    ImageURL:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 4,
    RoomNumber: '104',
    Floor: 1,
    RoomTypeID: 2,
    RoomType: 'Royal Twin',
    RoomTypeKm: 'បន្ទប់ភ្លោះ Royal',
    Rate: 85,
    Capacity: 3,
    Status: 'Available',
    ImageURL:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 5,
    RoomNumber: '201',
    Floor: 2,
    RoomTypeID: 3,
    RoomType: 'Pavilion Suite',
    RoomTypeKm: 'បន្ទប់ស្វីត Pavilion',
    Rate: 120,
    Capacity: 4,
    Status: 'Occupied',
    ImageURL:
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 6,
    RoomNumber: '202',
    Floor: 2,
    RoomTypeID: 1,
    RoomType: 'Lotus Deluxe',
    RoomTypeKm: 'បន្ទប់ផ្កាឈូក Deluxe',
    Rate: 75,
    Capacity: 2,
    Status: 'Available',
    ImageURL:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 7,
    RoomNumber: '203',
    Floor: 2,
    RoomTypeID: 2,
    RoomType: 'Royal Twin',
    RoomTypeKm: 'បន្ទប់ភ្លោះ Royal',
    Rate: 85,
    Capacity: 2,
    Status: 'Maintenance',
    ImageURL:
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=500&q=80',
  },
  {
    RoomID: 8,
    RoomNumber: '301',
    Floor: 3,
    RoomTypeID: 3,
    RoomType: 'Pavilion Suite',
    RoomTypeKm: 'បន្ទប់ស្វីត Pavilion',
    Rate: 120,
    Capacity: 4,
    Status: 'Occupied',
    ImageURL:
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=500&q=80',
  },
]


const STATUS_FILTERS = ['All', 'Available', 'Occupied', 'Cleaning', 'Maintenance']

const STATUS_STYLE = {
  Available: 'border-[#C5E5D6] bg-[#E6F4EE] text-[#1F6E54]',
  Occupied: 'border-[#E7C2CE] bg-[#F4DCE3] text-[#A84F6B]',
  Cleaning: 'border-[#F2DCB8] bg-[#FDF3E3] text-[#9A6B4C]',
  Maintenance: 'border-[#E2D8DD] bg-[#F5F2F4] text-[#6E5F66]',
}

const ROOM_TYPES = [
  { RoomTypeID: 1, name: 'Lotus Deluxe', nameKm: 'បន្ទប់ផ្កាឈូក Deluxe', rate: 75, capacity: 2 },
  { RoomTypeID: 2, name: 'Royal Twin', nameKm: 'បន្ទប់ភ្លោះ Royal', rate: 85, capacity: 3 },
  { RoomTypeID: 3, name: 'Pavilion Suite', nameKm: 'បន្ទប់ស្វីត Pavilion', rate: 120, capacity: 4 },
]

function Pavilions() {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const [rooms, setRooms] = useState([])

  useEffect(() => {
    api
      .getRooms()
      .then((data) =>
        setRooms(
          data.map((r) => ({
            RoomID: r.room_id,
            RoomNumber: r.room_number,
            Floor: Number(r.room_number[0]),
            RoomType: r.type_name,
            Rate: Number(r.price_per_night),
            Capacity: r.capacity,
            Status: r.status[0] + r.status.slice(1).toLowerCase(),
            ImageURL: DEFAULT_ROOM_IMAGE,
          }))
        )
      )
      .catch((err) => console.error('Could not load rooms:', err))
  }, [])

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [floorFilter, setFloorFilter] = useState('All')
  const [isAddOpen, setIsAddOpen] = useState(false)

  const [roomNumber, setRoomNumber] = useState('')
  const [floor, setFloor] = useState(1)
  const [roomTypeId, setRoomTypeId] = useState(1)
  const [imageUrl, setImageUrl] = useState('')
  const [imagePreview, setImagePreview] = useState('')

  const counts = useMemo(() => {
    return {
      total: rooms.length,
      available: rooms.filter((r) => r.Status === 'Available').length,
      occupied: rooms.filter((r) => r.Status === 'Occupied').length,
      cleaning: rooms.filter((r) => r.Status === 'Cleaning').length,
      maintenance: rooms.filter((r) => r.Status === 'Maintenance').length,
    }
  }, [rooms])

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rooms.filter((room) => {
      const matchesStatus =
        statusFilter === 'All' || room.Status === statusFilter
      const matchesFloor =
        floorFilter === 'All' || Number(room.Floor) === Number(floorFilter)
      const matchesQuery =
        !q ||
        room.RoomNumber.toLowerCase().includes(q) ||
        room.RoomType.toLowerCase().includes(q) ||
        (room.RoomTypeKm || '').toLowerCase().includes(q)
      return matchesStatus && matchesFloor && matchesQuery
    })
  }, [rooms, search, statusFilter, floorFilter])

  const updateRoomStatus = async (roomId, nextStatus) => {
    try {
      await api.updateRoomStatus(roomId, nextStatus)
      setRooms((prev) =>
        prev.map((r) => (r.RoomID === roomId ? { ...r, Status: nextStatus } : r))
      )
    } catch (err) {
      console.error('Could not save status:', err)
    }
  }

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const preview = URL.createObjectURL(file)
    setImagePreview(preview)
    setImageUrl('')
  }

  const resetModal = () => {
    setRoomNumber('')
    setFloor(1)
    setRoomTypeId(1)
    setImageUrl('')
    setImagePreview('')
    setIsAddOpen(false)
  }

  const handleAddRoom = (e) => {
    e.preventDefault()
    const cleanNum = roomNumber.trim()
    if (!cleanNum) return

    const typeObj =
      ROOM_TYPES.find((rt) => rt.RoomTypeID === Number(roomTypeId)) ||
      ROOM_TYPES[0]

    const newRoom = {
      RoomID: Date.now(),
      RoomNumber: cleanNum,
      Floor: Number(floor),
      RoomTypeID: typeObj.RoomTypeID,
      RoomType: typeObj.name,
      RoomTypeKm: typeObj.nameKm,
      Rate: typeObj.rate,
      Capacity: typeObj.capacity,
      Status: 'Available',
      ImageURL: imagePreview || imageUrl.trim() || DEFAULT_ROOM_IMAGE,
    }

    setRooms((prev) => [...prev, newRoom])
    resetModal()
  }

  return (
    <div className="bg-[#FAF7F8] px-4 py-6 text-[#2A2226] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {t('pavilions')}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'គ្រប់គ្រងបន្ទប់ ប្រភេទបន្ទប់ អត្រាតម្លៃ និងស្ថានភាពសម្អាត'
                : 'Manage rooms, RoomType rates, floors, and housekeeping status'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#B45373] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#993E5C]"
          >
            <Plus size={16} strokeWidth={2.4} />
            <span>{isKm ? 'បន្ថែមបន្ទប់' : 'Add Room'}</span>
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-4 py-4">
            <p className="text-[11px] font-semibold text-[#6E5F66] uppercase">
              {isKm ? 'បន្ទប់សរុប' : 'Total Rooms'}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#2A2226]">
              {counts.total}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-4 py-4">
            <p className="text-[11px] font-semibold text-[#1F6E54] uppercase">
              {t('Available')}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#1F6E54]">
              {counts.available}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-4 py-4">
            <p className="text-[11px] font-semibold text-[#A84F6B] uppercase">
              {t('Occupied')}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#A84F6B]">
              {counts.occupied}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-4 py-4">
            <p className="text-[11px] font-semibold text-[#9A6B4C] uppercase">
              {t('Cleaning')}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#9A6B4C]">
              {counts.cleaning}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl border border-[#EADCE2] bg-white px-4 py-4 sm:col-span-1">
            <p className="text-[11px] font-semibold text-[#6E5F66] uppercase">
              {t('Maintenance')}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#6E5F66]">
              {counts.maintenance}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#EADCE2] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-[240px]">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8E7A82]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isKm
                    ? 'ស្វែងរកលេខបន្ទប់ ឬ ប្រភេទបន្ទប់...'
                    : 'Search room number or type...'
                }
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm text-[#2A2226] outline-none focus:border-[#C96A88]"
            >
              <option value="All">
                {isKm ? 'គ្រប់ជាន់' : 'All Floors'}
              </option>
              <option value="1">{isKm ? 'ជាន់ទី ១' : 'Floor 1'}</option>
              <option value="2">{isKm ? 'ជាន់ទី ២' : 'Floor 2'}</option>
              <option value="3">{isKm ? 'ជាន់ទី ៣' : 'Floor 3'}</option>
            </select>
          </div>

          <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${statusFilter === status
                  ? 'bg-[#F4DCE3] text-[#A84F6B]'
                  : 'text-[#6E5F66] hover:bg-[#FDF9FA] hover:text-[#2A2226]'
                  }`}
              >
                {t(status)}
              </button>
            ))}
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRooms.map((room) => (
            <article
              key={room.RoomID}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#EADCE2] bg-white"
            >
              <div className="relative h-40 w-full bg-[#FAF7F8]">
                <img
                  src={room.ImageURL}
                  alt={`Room ${room.RoomNumber}`}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-3 right-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLE[room.Status] ||
                    'border-[#EADCE2] bg-white text-[#2A2226]'
                    }`}
                >
                  {t(room.Status)}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-serif text-xl font-bold text-[#2A2226]">
                      {isKm ? `បន្ទប់ ${room.RoomNumber}` : `Room ${room.RoomNumber}`}
                    </h2>
                    <span className="text-sm font-bold text-[#A84F6B]">
                      ${room.Rate}
                      <span className="text-xs font-normal text-[#8E7A82]">
                        /{isKm ? 'យប់' : 'nt'}
                      </span>
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-medium text-[#6E5F66]">
                    {isKm && room.RoomTypeKm ? room.RoomTypeKm : room.RoomType}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8E7A82]">
                    {isKm ? `ជាន់ទី ${room.Floor}` : `Floor ${room.Floor}`} •{' '}
                    {isKm
                      ? `ផ្ទុកបាន ${room.Capacity} នាក់`
                      : `Up to ${room.Capacity} guests`}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EADCE2] pt-3">
                  <label className="sr-only" htmlFor={`status-${room.RoomID}`}>
                    {t('status')}
                  </label>
                  <select
                    id={`status-${room.RoomID}`}
                    value={room.Status}
                    onChange={(e) => updateRoomStatus(room.RoomID, e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-1.5 text-xs font-semibold text-[#2A2226] outline-none focus:border-[#C96A88]"
                  >
                    <option value="Available">{t('Available')}</option>
                    <option value="Occupied">{t('Occupied')}</option>
                    <option value="Cleaning">{t('Cleaning')}</option>
                    <option value="Maintenance">{t('Maintenance')}</option>
                  </select>

                  {room.Status === 'Cleaning' && (
                    <button
                      type="button"
                      onClick={() => updateRoomStatus(room.RoomID, 'Available')}
                      title={isKm ? 'សម្អាតរួច' : 'Mark Ready'}
                      className="cursor-pointer rounded-xl border border-[#C5E5D6] bg-[#E6F4EE] p-2 text-[#1F6E54] hover:bg-[#d3ede2]"
                    >
                      <Sparkles size={14} />
                    </button>
                  )}
                  {room.Status === 'Maintenance' && (
                    <span className="rounded-xl border border-[#EADCE2] bg-[#FAF7F8] p-2 text-[#6E5F66]">
                      <Wrench size={14} />
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-6 py-12 text-center">
            <Building2 size={28} className="mx-auto text-[#C96A88]" />
            <p className="mt-2 text-sm font-medium text-[#6E5F66]">
              {isKm
                ? 'រកមិនឃើញបន្ទប់តាមលក្ខខណ្ឌនេះទេ។'
                : 'No rooms match your current filters.'}
            </p>
          </div>
        )}
      </div>

      {/* Add Room Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EADCE2] pb-4">
              <div>
                <h2 className="font-serif text-2xl leading-snug font-bold text-[#2A2226]">
                  {isKm ? 'បន្ថែមបន្ទប់ថ្មី' : 'Add New Room'}
                </h2>
                <p className="text-xs text-[#6E5F66]">
                  {isKm ? 'ភ្ជាប់ជាមួយ RoomType និងជាន់' : 'Linked to RoomType & Floor'}
                </p>
              </div>
              <button
                type="button"
                onClick={resetModal}
                className="cursor-pointer rounded-lg p-1 text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddRoom} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                  {isKm ? 'លេខបន្ទប់' : 'Room Number'}
                </label>
                <input
                  type="text"
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="302"
                  className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[120px_1fr]">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'ជាន់' : 'Floor'}
                  </label>
                  <select
                    value={floor}
                    onChange={(e) => setFloor(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                  >
                    <option value={1}>{isKm ? 'ជាន់ទី ១' : 'Floor 1'}</option>
                    <option value={2}>{isKm ? 'ជាន់ទី ២' : 'Floor 2'}</option>
                    <option value={3}>{isKm ? 'ជាន់ទី ៣' : 'Floor 3'}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'ប្រភេទបន្ទប់' : 'Room Type'}
                  </label>
                  <select
                    value={roomTypeId}
                    onChange={(e) => setRoomTypeId(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                  >
                    {ROOM_TYPES.map((rt) => (
                      <option key={rt.RoomTypeID} value={rt.RoomTypeID}>
                        {isKm ? rt.nameKm : rt.name} (${rt.rate})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                  {isKm ? 'រូបភាពបន្ទប់' : 'Room Image'}
                </label>

                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#EADCE2] bg-[#FAF7F8]">
                    <img
                      src={imagePreview || imageUrl || DEFAULT_ROOM_IMAGE}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="block w-full cursor-pointer text-xs text-[#6E5F66] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#F4DCE3] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#A84F6B] hover:file:bg-[#e8c6d0]"
                    />
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value)
                        setImagePreview('')
                      }}
                      placeholder={
                        isKm
                          ? 'ឬបិទភ្ជាប់តំណរូបភាព (https://...)'
                          : 'Or paste image URL (https://...)'
                      }
                      className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-1.5 text-xs outline-none focus:border-[#C96A88] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetModal}
                  className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
                >
                  {t('cancelBtn')}
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-[#C96A88] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A84F6B]"
                >
                  {isKm ? 'រក្សាទុក' : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Pavilions