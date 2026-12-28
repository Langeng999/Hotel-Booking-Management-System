import { useLanguage } from '../context/LanguageContext'

const DEFAULT_ROOMS = [
  { id: 1, code: 'Rm 101', type: 'Deluxe', status: 'Occupied', guest: 'Sok Dara' },
  { id: 2, code: 'Rm 201', type: 'Suite', status: 'Occupied', guest: 'Elena Rostova' },
  { id: 3, code: 'Rm 103', type: 'Standard', status: 'Cleaning', guest: null },
  { id: 4, code: 'Rm 104', type: 'Deluxe', status: 'Available', guest: null },
  { id: 5, code: 'Rm 301', type: 'Pavilion', status: 'Reserved', guest: 'Bopha Meas' },
]

const STATUS_META = {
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

export default function RoomStatusCard({ rooms = DEFAULT_ROOMS, onSelectRoom }) {
  const { lang } = useLanguage()
  const isKm = lang === 'km'

  const counts = rooms.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1
    return acc
  }, {})

  return (
    <section className="mt-4 rounded-2xl border border-[#EADCE2] bg-white p-5">
      <div className="flex items-center justify-between border-b border-[#EADCE2] pb-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#2A2226]">
            {isKm ? 'ស្ថានភាពបន្ទប់' : 'Room Status'}
          </h3>
          <p className="text-[11px] text-[#6E5F66]">
            {isKm ? 'ទិដ្ឋភាពបន្ទប់ប្រចាំថ្ងៃ' : 'Live front-desk room state'}
          </p>
        </div>
        <span className="rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-2.5 py-0.5 text-xs font-semibold text-[#6E5F66]">
          {rooms.length}
        </span>
      </div>

      {/* Summary pills */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {Object.entries(STATUS_META).map(([key, meta]) => (
          <div
            key={key}
            className="flex items-center justify-between rounded-xl border border-[#EADCE2]/80 bg-[#FAF7F8] px-3 py-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 font-medium text-[#5B4D54]">
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              {isKm ? meta.km : meta.en}
            </span>
            <span className="font-bold tabular-nums text-[#2A2226]">
              {counts[key] || 0}
            </span>
          </div>
        ))}
      </div>

      {/* Compact room list */}
      <div className="mt-3.5 max-h-56 space-y-2 overflow-y-auto pr-0.5">
        {rooms.map((room) => {
          const meta = STATUS_META[room.status] || STATUS_META.Available
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom?.(room)}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#EADCE2]/70 bg-white px-3 py-2 text-left transition-colors hover:border-[#C96A88] hover:bg-[#FDF9FA]"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#2A2226]">{room.code}</p>
                <p className="truncate text-[11px] text-[#6E5F66]">
                  {room.guest || room.type}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${meta.badge}`}
              >
                {isKm ? meta.km : meta.en}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}