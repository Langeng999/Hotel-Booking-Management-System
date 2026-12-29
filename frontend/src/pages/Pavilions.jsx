import { useEffect, useMemo, useState } from 'react'
import { api, API_BASE } from '../api/client'
import {
  Building2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const DEFAULT_ROOM_IMAGE =
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=500&q=80'

const STATUS_FILTERS = ['All', 'Available', 'Occupied', 'Cleaning', 'Maintenance']

const STATUS_STYLE = {
  Available: 'border-[#C5E5D6] bg-[#E6F4EE] text-[#1F6E54]',
  Occupied: 'border-[#E7C2CE] bg-[#F4DCE3] text-[#A84F6B]',
  Cleaning: 'border-[#F2DCB8] bg-[#FDF3E3] text-[#9A6B4C]',
  Maintenance: 'border-[#E2D8DD] bg-[#F5F2F4] text-[#6E5F66]',
}

const ROOM_TYPES = [
  { RoomTypeID: 1, name: 'Pavilion Deluxe', nameKm: 'Pavilion Deluxe', rate: 65, capacity: 2 },
  { RoomTypeID: 2, name: 'Lotus Suite', nameKm: 'Lotus Suite', rate: 110, capacity: 4 },
]

function inferFloor(roomNumber) {
  const match = String(roomNumber || '').match(/\d/)
  return match ? Number(match[0]) : 1
}

function formatStatus(rawStatus) {
  if (!rawStatus) return 'Available'
  const lower = String(rawStatus).toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

function Pavilions() {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const [rooms, setRooms] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [floorFilter, setFloorFilter] = useState('All')

  // Add / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [roomNumber, setRoomNumber] = useState('')
  const [floor, setFloor] = useState(1)
  const [roomTypeId, setRoomTypeId] = useState(1)
  const [roomStatus, setRoomStatus] = useState('Available')
  const [imageUrl, setImageUrl] = useState('')
  const [imagePreview, setImagePreview] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Delete modal state
  const [roomToDelete, setRoomToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    api
      .getRooms()
      .then((data) =>
        setRooms(
          data.map((r) => {
            const matchedType =
              ROOM_TYPES.find((rt) => rt.RoomTypeID === Number(r.room_type_id)) ||
              ROOM_TYPES.find((rt) => rt.name === r.type_name)

            return {
              RoomID: r.room_id,
              RoomNumber: String(r.room_number),
              Floor: Number(r.floor) || inferFloor(r.room_number),
              RoomTypeID: Number(r.room_type_id) || matchedType?.RoomTypeID || 1,
              RoomType: r.type_name || matchedType?.name || 'Pavilion Deluxe',
              RoomTypeKm: matchedType?.nameKm || r.type_name || 'Pavilion Deluxe',
              Rate: Number(r.price_per_night) || matchedType?.rate || 65,
              Capacity: Number(r.capacity) || matchedType?.capacity || 2,
              Status: formatStatus(r.status),
              ImageURL: r.image_path ? `${API_BASE}/${r.image_path}` : DEFAULT_ROOM_IMAGE,
            }
          })
        )
      )
      .catch((err) => console.error('Could not load rooms:', err))
  }, [])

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

  const resetModal = () => {
    setEditingRoom(null)
    setRoomNumber('')
    setFloor(1)
    setRoomTypeId(1)
    setRoomStatus('Available')
    setImageUrl('')
    setImagePreview('')
    setImageFile(null)
    setIsFormOpen(false)
  }

  const openAddModal = () => {
    setEditingRoom(null)
    setRoomNumber('')
    setFloor(1)
    setRoomTypeId(1)
    setRoomStatus('Available')
    setImageUrl('')
    setImagePreview('')
    setImageFile(null)
    setIsFormOpen(true)
  }

  const openEditModal = (room) => {
    setEditingRoom(room)
    setRoomNumber(room.RoomNumber)
    setFloor(room.Floor || inferFloor(room.RoomNumber))
    setRoomTypeId(room.RoomTypeID || 1)
    setRoomStatus(room.Status || 'Available')
    setImageUrl(room.ImageURL === DEFAULT_ROOM_IMAGE ? '' : room.ImageURL)
    setImagePreview('')
    setImageFile(null)
    setIsFormOpen(true)
  }

  const updateRoomStatus = async (roomId, nextStatus) => {
    try {
      await api.updateRoomStatus(roomId, nextStatus)
      setRooms((prev) =>
        prev.map((r) => (r.RoomID === roomId ? { ...r, Status: nextStatus } : r))
      )
    } catch (err) {
      console.error('Could not save status:', err)
      alert(
        (isKm ? 'មិនអាចរក្សាទុកស្ថានភាពបានទេ៖ ' : 'Could not save status: ') +
          err.message
      )
    }
  }

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setImageUrl('')
  }

  const handleSaveRoom = async (e) => {
    e.preventDefault()
    const cleanNum = roomNumber.trim()
    if (!cleanNum || isSubmitting) return

    const type =
      ROOM_TYPES.find((rt) => rt.RoomTypeID === Number(roomTypeId)) || ROOM_TYPES[0]

    setIsSubmitting(true)
    try {
      if (editingRoom) {
        const payload = {
          RoomNumber: cleanNum,
          Floor: Number(floor),
          RoomTypeID: type.RoomTypeID,
          Status: roomStatus.toUpperCase(),
          ImageURL: imageUrl.trim() || null,
        }

        const updated = api.updateRoom
          ? await api.updateRoom(editingRoom.RoomID, payload)
          : null

        if (imageFile && api.uploadRoomImage) {
          await api.uploadRoomImage(editingRoom.RoomID, imageFile)
        }

        const nextImage =
          imagePreview ||
          (updated?.image_path ? `${API_BASE}/${updated.image_path}` : '') ||
          imageUrl.trim() ||
          editingRoom.ImageURL ||
          DEFAULT_ROOM_IMAGE

        setRooms((prev) =>
          prev.map((r) =>
            r.RoomID === editingRoom.RoomID
              ? {
                  ...r,
                  RoomNumber: updated?.room_number ?? cleanNum,
                  Floor: Number(updated?.floor ?? floor),
                  RoomTypeID: Number(updated?.room_type_id ?? type.RoomTypeID),
                  RoomType: updated?.type_name ?? type.name,
                  RoomTypeKm: type.nameKm,
                  Rate: Number(updated?.price_per_night ?? type.rate),
                  Capacity: Number(updated?.capacity ?? type.capacity),
                  Status: formatStatus(updated?.status ?? roomStatus),
                  ImageURL: nextImage,
                }
              : r
          )
        )
      } else {
        const saved = await api.createRoom({
          RoomNumber: cleanNum,
          Floor: Number(floor),
          RoomTypeID: type.RoomTypeID,
          Status: roomStatus.toUpperCase(),
        })

        if (imageFile && api.uploadRoomImage) {
          await api.uploadRoomImage(saved.room_id, imageFile)
        }

        setRooms((prev) => [
          ...prev,
          {
            RoomID: saved.room_id,
            RoomNumber: saved.room_number ?? cleanNum,
            Floor: Number(saved.floor ?? floor),
            RoomTypeID: type.RoomTypeID,
            RoomType: type.name,
            RoomTypeKm: type.nameKm,
            Rate: type.rate,
            Capacity: type.capacity,
            Status: formatStatus(saved.status ?? roomStatus),
            ImageURL:
              imagePreview ||
              (saved.image_path ? `${API_BASE}/${saved.image_path}` : '') ||
              imageUrl.trim() ||
              DEFAULT_ROOM_IMAGE,
          },
        ])
      }

      resetModal()
    } catch (err) {
      alert(
        (isKm ? 'មិនអាចរក្សាទុកបន្ទប់បានទេ៖ ' : 'Could not save room: ') +
          err.message
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!roomToDelete || isDeleting) return

    setIsDeleting(true)
    try {
      if (api.deleteRoom) {
        await api.deleteRoom(roomToDelete.RoomID)
      }
      setRooms((prev) => prev.filter((r) => r.RoomID !== roomToDelete.RoomID))
      setRoomToDelete(null)
    } catch (err) {
      alert(
        (isKm ? 'មិនអាចលុបបន្ទប់បានទេ៖ ' : 'Could not delete room: ') +
          err.message
      )
    } finally {
      setIsDeleting(false)
    }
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
            onClick={openAddModal}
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
              <option value="All">{isKm ? 'គ្រប់ជាន់' : 'All Floors'}</option>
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
                className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === status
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
                  className={`absolute top-3 right-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    STATUS_STYLE[room.Status] ||
                    'border-[#EADCE2] bg-white text-[#2A2226]'
                  }`}
                >
                  {t(room.Status)}
                </span>

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(room)}
                    title={isKm ? 'កែប្រែបន្ទប់' : 'Edit Room'}
                    className="cursor-pointer rounded-lg border border-[#EADCE2] bg-white/95 p-1.5 text-[#2A2226] shadow-sm transition-colors hover:border-[#C96A88] hover:text-[#A84F6B]"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoomToDelete(room)}
                    title={isKm ? 'លុបបន្ទប់' : 'Delete Room'}
                    className="cursor-pointer rounded-lg border border-[#E7C2CE] bg-white/95 p-1.5 text-[#A84F6B] shadow-sm transition-colors hover:bg-[#F4DCE3]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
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

      {/* Add / Edit Room Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EADCE2] pb-4">
              <div>
                <h2 className="font-serif text-2xl leading-snug font-bold text-[#2A2226]">
                  {editingRoom
                    ? isKm
                      ? 'កែប្រែបន្ទប់'
                      : 'Edit Room'
                    : isKm
                      ? 'បន្ថែមបន្ទប់ថ្មី'
                      : 'Add New Room'}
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

            <form onSubmit={handleSaveRoom} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {t('status')}
                  </label>
                  <select
                    value={roomStatus}
                    onChange={(e) => setRoomStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                  >
                    <option value="Available">{t('Available')}</option>
                    <option value="Occupied">{t('Occupied')}</option>
                    <option value="Cleaning">{t('Cleaning')}</option>
                    <option value="Maintenance">{t('Maintenance')}</option>
                  </select>
                </div>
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
                      src={
                        imagePreview ||
                        imageUrl ||
                        editingRoom?.ImageURL ||
                        DEFAULT_ROOM_IMAGE
                      }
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
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-xl bg-[#C96A88] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A84F6B] disabled:opacity-60"
                >
                  {isSubmitting
                    ? isKm
                      ? 'កំពុងរក្សាទុក...'
                      : 'Saving...'
                    : editingRoom
                      ? isKm
                        ? 'ធ្វើបច្ចុប្បន្នភាព'
                        : 'Update Room'
                      : isKm
                        ? 'រក្សាទុក'
                        : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {roomToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EADCE2] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#2A2226]">
                {isKm ? 'បញ្ជាក់ការលុបបន្ទប់' : 'Delete Room'}
              </h2>
              <button
                type="button"
                onClick={() => setRoomToDelete(null)}
                className="cursor-pointer rounded-lg p-1 text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-4 text-sm text-[#6E5F66]">
              {isKm ? (
                <>
                  តើអ្នកប្រាកដទេថាចង់លុប{' '}
                  <span className="font-semibold text-[#2A2226]">
                    បន្ទប់ {roomToDelete.RoomNumber}
                  </span>{' '}
                  ចេញពីប្រព័ន្ធ?
                </>
              ) : (
                <>
                  Are you sure you want to remove{' '}
                  <span className="font-semibold text-[#2A2226]">
                    Room {roomToDelete.RoomNumber}
                  </span>
                  ?
                </>
              )}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRoomToDelete(null)}
                className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                {t('cancelBtn')}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-[#A84F6B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8D3E58] disabled:opacity-60"
              >
                {isDeleting
                  ? isKm
                    ? 'កំពុងលុប...'
                    : 'Deleting...'
                  : isKm
                    ? 'លុបបន្ទប់'
                    : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Pavilions