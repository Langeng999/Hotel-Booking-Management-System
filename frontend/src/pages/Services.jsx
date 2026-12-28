import { useEffect, useMemo, useState } from 'react'
import {
  Sparkles,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Image as ImageIcon,
  CheckCircle2,
  PauseCircle,
  Tag,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const STORAGE_KEY = 'lotus_pavilion_services_v1'

const CATEGORIES = [
  { id: 'transfer', en: 'Transfer', km: 'ដឹកជញ្ជូន' },
  { id: 'dining', en: 'Dining', km: 'អាហារ' },
  { id: 'wellness', en: 'Wellness', km: 'សុខភាព និងស្ប៉ា' },
  { id: 'room', en: 'Room Extra', km: 'បន្ថែមក្នុងបន្ទប់' },
  { id: 'laundry', en: 'Laundry', km: 'បោកអ៊ុត' },
]

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80'

const INITIAL_SERVICES = [
  {
    id: 'SRV-1',
    category: 'transfer',
    nameEn: 'Airport Pickup',
    nameKm: 'ទទួលពីអាកាសយានដ្ឋាន',
    descEn: 'Private sedan transfer from Phnom Penh International Airport.',
    descKm: 'សេវាដឹកជញ្ជូនឯកជនពីអាកាសយានដ្ឋានអន្តរជាតិភ្នំពេញ។',
    price: 25,
    available: true,
    image:
      'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'SRV-2',
    category: 'dining',
    nameEn: 'Breakfast Buffet',
    nameKm: 'អាហារពេលព្រឹកប៊ូហ្វេ',
    descEn: 'Daily Khmer & Continental breakfast at the Lotus Terrace.',
    descKm: 'អាហារពេលព្រឹកបែបខ្មែរ និងអឺរ៉ុបប្រចាំថ្ងៃនៅ Lotus Terrace។',
    price: 15,
    available: true,
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'SRV-3',
    category: 'wellness',
    nameEn: 'Khmer Spa Massage',
    nameKm: 'ម៉ាស្សាស្ប៉ាខ្មែរ',
    descEn: '60-minute aromatic traditional massage session.',
    descKm: 'ម៉ាស្សាប្រពៃណីខ្មែរក្លិនក្រអូប រយៈពេល ៦០ នាទី។',
    price: 40,
    available: true,
    image:
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'SRV-4',
    category: 'room',
    nameEn: 'Extra Bed',
    nameKm: 'គ្រែបន្ថែម',
    descEn: 'Foldable single bed with full luxury linen set.',
    descKm: 'គ្រែទោលបត់បាន ជាមួយកម្រាលពូកប្រណិតពេញលេញ។',
    price: 20,
    available: true,
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'SRV-5',
    category: 'laundry',
    nameEn: 'Express Laundry',
    nameKm: 'បោកអ៊ុតរហ័ស',
    descEn: 'Same-day wash, press, and folding service per bag.',
    descKm: 'បោក គក់ និងបត់ក្នុងថ្ងៃតែមួយ សម្រាប់មួយថង់។',
    price: 12,
    available: false,
    image:
      'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=900&q=80',
  },
]

const EMPTY_FORM = {
  id: '',
  category: 'room',
  nameEn: '',
  nameKm: '',
  descEn: '',
  descKm: '',
  price: 15,
  available: true,
  image: '',
}

function loadServices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_SERVICES
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : INITIAL_SERVICES
  } catch {
    return INITIAL_SERVICES
  }
}

function getNextServiceId(list) {
  const maxNum = list.reduce((max, item) => {
    const match = String(item.id).match(/(\d+)$/)
    const num = match ? Number(match[1]) : 0
    return Math.max(max, num)
  }, 0)
  return `SRV-${maxNum + 1}`
}

function Services() {
  const { lang } = useLanguage()
  const isKm = lang === 'km'

  const [services, setServices] = useState(loadServices)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all') // all | available | unavailable
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(services))
    } catch {
      // Ignore storage quota/private-mode errors
    }
  }, [services])

  const stats = useMemo(() => {
    const total = services.length
    const availableCount = services.filter((s) => s.available).length
    const pausedCount = total - availableCount
    const avgPrice = total
      ? services.reduce((sum, s) => sum + Number(s.price || 0), 0) / total
      : 0
    return { total, availableCount, pausedCount, avgPrice }
  }, [services])

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase()
    return services.filter((srv) => {
      if (filter === 'available' && !srv.available) return false
      if (filter === 'unavailable' && srv.available) return false
      if (categoryFilter !== 'all' && srv.category !== categoryFilter) return false
      if (!q) return true
      return (
        srv.id.toLowerCase().includes(q) ||
        srv.nameEn.toLowerCase().includes(q) ||
        srv.nameKm.toLowerCase().includes(q) ||
        srv.descEn.toLowerCase().includes(q) ||
        srv.descKm.toLowerCase().includes(q)
      )
    })
  }, [services, query, filter, categoryFilter])

  const getCategoryLabel = (catId) => {
    const found = CATEGORIES.find((c) => c.id === catId)
    if (!found) return catId
    return isKm ? found.km : found.en
  }

  const openAddModal = () => {
    setEditingId(null)
    setForm({
      ...EMPTY_FORM,
      id: getNextServiceId(services),
    })
    setModalOpen(true)
  }

  const openEditModal = (srv) => {
    setEditingId(srv.id)
    setForm({
      category: 'room',
      ...srv,
    })
    setModalOpen(true)
  }

  const toggleAvailability = (id) => {
    setServices((prev) =>
      prev.map((srv) =>
        srv.id === id ? { ...srv, available: !srv.available } : srv
      )
    )
  }

  const handleDelete = (id) => {
    setServices((prev) => prev.filter((srv) => srv.id !== id))
  }

  const handleSave = (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      nameKm: form.nameKm.trim() || form.nameEn.trim(),
      descKm: form.descKm.trim() || form.descEn.trim(),
      price: Math.max(0, Number(form.price) || 0),
      image: form.image.trim() || FALLBACK_IMAGE,
    }

    if (editingId) {
      setServices((prev) =>
        prev.map((srv) => (srv.id === editingId ? payload : srv))
      )
    } else {
      setServices((prev) => [...prev, payload])
    }
    setModalOpen(false)
  }

  const clearFilters = () => {
    setQuery('')
    setFilter('all')
    setCategoryFilter('all')
  }

  return (
    <div className="bg-[#FAF7F8] px-4 py-6 text-[#2A2226] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {isKm ? 'សេវាកម្មសណ្ឋាគារ' : 'Hotel Services'}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'គ្រឿងបរិក្ខារបន្ថែម និងសេវាកម្មភ្ញៀវ (តារាង Service)'
                : 'Extra amenities & add-on services (Service table)'}
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#B45373] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#993E5C]"
          >
            <Plus size={15} />
            <span>{isKm ? 'បន្ថែមសេវាកម្ម' : 'Add Service'}</span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.06em] text-[#6E5F66] uppercase">
                {isKm ? 'សេវាសរុប' : 'Total Services'}
              </span>
              <Sparkles size={15} className="text-[#C96A88]" />
            </div>
            <p className="mt-1.5 font-serif text-2xl font-bold tabular-nums text-[#2A2226]">
              {stats.total}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.06em] text-[#6E5F66] uppercase">
                {isKm ? 'កំពុងបើក' : 'Available'}
              </span>
              <CheckCircle2 size={15} className="text-[#1F6E54]" />
            </div>
            <p className="mt-1.5 font-serif text-2xl font-bold tabular-nums text-[#1F6E54]">
              {stats.availableCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.06em] text-[#6E5F66] uppercase">
                {isKm ? 'ផ្អាកបណ្ដោះអាសន្ន' : 'Unavailable'}
              </span>
              <PauseCircle size={15} className="text-[#8E7A82]" />
            </div>
            <p className="mt-1.5 font-serif text-2xl font-bold tabular-nums text-[#6E5F66]">
              {stats.pausedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.06em] text-[#6E5F66] uppercase">
                {isKm ? 'តម្លៃមធ្យម' : 'Avg. Price'}
              </span>
              <Tag size={15} className="text-[#C89B7B]" />
            </div>
            <p className="mt-1.5 font-serif text-2xl font-bold tabular-nums text-[#A84F6B]">
              ${stats.avgPrice.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#EADCE2] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#8E7A82]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isKm ? 'ស្វែងរកសេវាកម្ម ឬលេខកូដ...' : 'Search services or ID...'
              }
              className="w-full rounded-full border border-[#EADCE2] bg-[#FAF7F8] py-2 pr-4 pl-9 text-xs outline-none focus:border-[#C96A88] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-1.5 text-xs font-semibold text-[#2A2226] outline-none focus:border-[#C96A88]"
            >
              <option value="all">
                {isKm ? 'គ្រប់ប្រភេទ' : 'All Categories'}
              </option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isKm ? cat.km : cat.en}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-full border border-[#EADCE2] bg-[#FAF7F8] p-1">
              {[
                { id: 'all', label: isKm ? 'ទាំងអស់' : 'All' },
                { id: 'available', label: isKm ? 'មានសេវា' : 'Available' },
                { id: 'unavailable', label: isKm ? 'ផ្អាក' : 'Unavailable' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? 'bg-[#C96A88] text-white'
                      : 'text-[#6E5F66] hover:text-[#2A2226]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8C5CE] bg-white px-6 py-12 text-center">
            <Sparkles size={24} className="mx-auto text-[#C96A88]" />
            <p className="mt-2 text-sm font-semibold text-[#2A2226]">
              {isKm ? 'រកមិនឃើញសេវាកម្មទេ' : 'No matching services found'}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 cursor-pointer rounded-full border border-[#EADCE2] px-4 py-1.5 text-xs font-semibold text-[#A84F6B] hover:bg-[#FAF7F8]"
            >
              {isKm ? 'សម្អាតតម្រង' : 'Clear filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredServices.map((srv) => (
              <article
                key={srv.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#EADCE2] bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-48 w-full overflow-hidden bg-[#F5EEF1]">
                  <img
                    src={srv.image || FALLBACK_IMAGE}
                    alt={isKm ? srv.nameKm : srv.nameEn}
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                      srv.available ? '' : 'grayscale-[45%] opacity-80'
                    }`}
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-[#2A2226]/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {srv.id}
                    </span>
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#A84F6B] backdrop-blur-xs">
                      {getCategoryLabel(srv.category)}
                    </span>
                  </div>
                  <span className="absolute right-3 bottom-3 rounded-full bg-[#2A2226]/85 px-3 py-1 text-xs font-bold tabular-nums text-white backdrop-blur-xs">
                    ${Number(srv.price).toFixed(2)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="text-base font-bold text-[#2A2226]">
                      {isKm ? srv.nameKm : srv.nameEn}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#6E5F66]">
                      {isKm ? srv.descKm : srv.descEn}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#EADCE2]/70 pt-3.5">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(srv.id)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        srv.available
                          ? 'bg-[#E6F4EE] text-[#1F6E54] hover:bg-[#D5ECE2]'
                          : 'bg-[#F5F2F4] text-[#6E5F66] hover:bg-[#EAE3E7]'
                      }`}
                    >
                      {srv.available
                        ? isKm
                          ? 'មានសេវា'
                          : 'Available'
                        : isKm
                          ? 'មិនមាន'
                          : 'Unavailable'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(srv)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#EADCE2] px-3 py-1.5 text-xs font-semibold text-[#6E5F66] transition-colors hover:bg-[#FAF7F8] hover:text-[#2A2226]"
                      >
                        <Pencil size={13} />
                        <span>{isKm ? 'កែ' : 'Edit'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(srv.id)}
                        title={isKm ? 'លុប' : 'Delete'}
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#EADCE2] p-1.5 text-[#8E7A82] transition-colors hover:border-[#F2CDD6] hover:bg-[#FBE8EC] hover:text-[#9E2A3B]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/50 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#EADCE2] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2A2226]">
                <Sparkles size={16} className="text-[#C96A88]" />
                <span>
                  {editingId
                    ? isKm
                      ? 'កែប្រែសេវាកម្ម'
                      : 'Edit Service'
                    : isKm
                      ? 'បន្ថែមសេវាកម្មថ្មី'
                      : 'Add Service'}
                </span>
                <span className="rounded-full bg-[#FAF7F8] px-2 py-0.5 text-[10px] font-semibold text-[#6E5F66]">
                  {form.id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Live Image Preview */}
            <div className="mb-4 h-36 w-full overflow-hidden rounded-xl border border-[#EADCE2] bg-[#FAF7F8]">
              <img
                src={form.image.trim() || FALLBACK_IMAGE}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Name (EN)</label>
                  <input
                    required
                    type="text"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Name (KM)</label>
                  <input
                    type="text"
                    value={form.nameKm}
                    onChange={(e) => setForm({ ...form, nameKm: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    {isKm ? 'ប្រភេទ' : 'Category'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {isKm ? cat.km : cat.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">Price (USD)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm tabular-nums outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Description (EN)</label>
                <textarea
                  rows={2}
                  value={form.descEn}
                  onChange={(e) => setForm({ ...form, descEn: e.target.value })}
                  className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">Description (KM)</label>
                <textarea
                  rows={2}
                  value={form.descKm}
                  onChange={(e) => setForm({ ...form, descKm: e.target.value })}
                  className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 font-semibold">
                  <ImageIcon size={13} />
                  <span>Photo URL</span>
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 pt-1 font-semibold">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(e) =>
                    setForm({ ...form, available: e.target.checked })
                  }
                  className="accent-[#B45373]"
                />
                <span>{isKm ? 'មានសេវាសម្រាប់ភ្ញៀវ' : 'Available for guests'}</span>
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-[#EADCE2] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                {isKm ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#B45373] px-5 py-2 text-xs font-semibold text-white hover:bg-[#993E5C]"
              >
                {isKm ? 'រក្សាទុក' : 'Save Service'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Services