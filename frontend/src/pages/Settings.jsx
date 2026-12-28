import { useEffect, useState } from 'react'
import {
  Building2,
  Check,
  Globe,
  QrCode,
  RotateCcw,
  Save,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const STORAGE_KEY = 'lotus_pavilion_settings_v1'

const DEFAULT_SETTINGS = {
  hotelName: 'Lotus Pavilion',
  address: 'National Road 6A, Phnom Penh, Cambodia',
  phone: '+855 23 000 000',
  email: 'frontdesk@lotuspavilion.com',
  taxPercent: 6.25,
  receiptTermsEn: 'Front-desk payment due upon check-in or check-out.',
  receiptTermsKm: 'ការទូទាត់នៅតុទទួលភ្ញៀវ (សាច់ប្រាក់, KHQR, ផ្ទេរប្រាក់ធនាគារ)។',
  bakongId: 'lotuspavilion@bkrt',
  bakongLabel: 'Lotus Pavilion KHQR',
  roomRates: [
    { id: 'RT-1', name: 'Lotus Deluxe', nameKm: 'បន្ទប់ផ្កាឈូក Deluxe', rate: 75 },
    { id: 'RT-2', name: 'Royal Twin', nameKm: 'បន្ទប់ភ្លោះ Royal', rate: 85 },
    { id: 'RT-3', name: 'Pavilion Suite', nameKm: 'បន្ទប់ស្វីត Pavilion', rate: 120 },
  ],
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      roomRates: Array.isArray(parsed.roomRates)
        ? parsed.roomRates
        : DEFAULT_SETTINGS.roomRates,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function Settings() {
  const { lang, setLang, t } = useLanguage()
  const isKm = lang === 'km'

  const [form, setForm] = useState(loadSettings)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    if (!savedNotice) return
    const timer = setTimeout(() => setSavedNotice(false), 2500)
    return () => clearTimeout(timer)
  }, [savedNotice])

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleRateChange = (id, nextRate) => {
    const numeric = Math.max(0, Number(nextRate) || 0)
    setForm((prev) => ({
      ...prev,
      roomRates: prev.roomRates.map((r) =>
        r.id === id ? { ...r, rate: numeric } : r
      ),
    }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    } catch {
      // Ignore storage quota/private-mode errors
    }
    setSavedNotice(true)
  }

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
    setForm(DEFAULT_SETTINGS)
    setSavedNotice(true)
  }

  return (
    <div className="bg-[#FAF7F8] px-4 py-6 text-[#2A2226] sm:px-6 lg:px-8">
      <form onSubmit={handleSave} className="mx-auto max-w-[1160px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {t('settings')}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'កំណត់ព័ត៌មានសណ្ឋាគារ ភាសា វិក្កយបត្រ KHQR និងតម្លៃបន្ទប់'
                : 'Property profile, language preference, KHQR receipt details, and room rates'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EADCE2] bg-white px-4 py-2 text-xs font-semibold text-[#6E5F66] transition-colors hover:bg-[#FDF9FA] hover:text-[#2A2226]"
            >
              <RotateCcw size={14} />
              <span>{isKm ? 'កំណត់ដើម' : 'Reset'}</span>
            </button>

            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#B45373] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#993E5C]"
            >
              {savedNotice ? <Check size={14} /> : <Save size={14} />}
              <span>
                {savedNotice
                  ? isKm
                    ? 'បានរក្សាទុក'
                    : 'Saved'
                  : isKm
                    ? 'រក្សាទុកការកំណត់'
                    : 'Save Settings'}
              </span>
            </button>
          </div>
        </div>

        {/* Language & Localization */}
        <section className="rounded-2xl border border-[#EADCE2] bg-white p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
            <Globe size={16} className="text-[#C96A88]" />
            <span>{isKm ? 'ភាសា និងរូបិយប័ណ្ណ' : 'Language & Currency'}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#2A2226]">
                {isKm ? 'ភាសាចម្បងរបស់ប្រព័ន្ធ' : 'Interface Language'}
              </p>
              <p className="text-xs text-[#6E5F66]">
                {isKm
                  ? 'ប្តូររវាងភាសាអង់គ្លេស និងភាសាខ្មែរភ្លាមៗ'
                  : 'Switches menus, tables, and printable receipts immediately'}
              </p>
            </div>

            <div className="inline-flex rounded-full border border-[#EADCE2] bg-[#FAF7F8] p-1">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  lang === 'en'
                    ? 'bg-[#C96A88] text-white'
                    : 'text-[#6E5F66] hover:text-[#2A2226]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('km')}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  lang === 'km'
                    ? 'bg-[#C96A88] text-white'
                    : 'text-[#6E5F66] hover:text-[#2A2226]'
                }`}
              >
                ខ្មែរ
              </button>
            </div>
          </div>
        </section>

        {/* Property & Receipt Details */}
        <section className="rounded-2xl border border-[#EADCE2] bg-white p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
            <Building2 size={16} className="text-[#C96A88]" />
            <span>{isKm ? 'ព័ត៌មានសណ្ឋាគារ និងវិក្កយបត្រ' : 'Property & Receipt Details'}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'ឈ្មោះសណ្ឋាគារ' : 'Property Name'}
              </label>
              <input
                type="text"
                value={form.hotelName}
                onChange={(e) => handleFieldChange('hotelName', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'លេខទូរស័ព្ទ' : 'Phone Number'}
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'អាសយដ្ឋាន' : 'Address'}
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'អ៊ីមែលតុទទួលភ្ញៀវ' : 'Front Desk Email'}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'អត្រាពន្ធវិក្កយបត្រ (%)' : 'Receipt Tax Rate (%)'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="50"
                value={form.taxPercent}
                onChange={(e) =>
                  handleFieldChange('taxPercent', Number(e.target.value) || 0)
                }
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm tabular-nums outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'លក្ខខណ្ឌវិក្កយបត្រ (EN)' : 'Receipt Terms (EN)'}
              </label>
              <input
                type="text"
                value={form.receiptTermsEn}
                onChange={(e) => handleFieldChange('receiptTermsEn', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'លក្ខខណ្ឌវិក្កយបត្រ (ខ្មែរ)' : 'Receipt Terms (KM)'}
              </label>
              <input
                type="text"
                value={form.receiptTermsKm}
                onChange={(e) => handleFieldChange('receiptTermsKm', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>
          </div>
        </section>

        {/* Bakong / KHQR Configuration */}
        <section className="rounded-2xl border border-[#EADCE2] bg-white p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
            <QrCode size={16} className="text-[#C96A88]" />
            <span>{isKm ? 'ការកំណត់ Bakong / KHQR' : 'Bakong / KHQR Defaults'}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'គណនី Bakong ID' : 'Bakong Account ID'}
              </label>
              <input
                type="text"
                value={form.bakongId}
                onChange={(e) => handleFieldChange('bakongId', e.target.value)}
                placeholder="lotuspavilion@bkrt"
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                {isKm ? 'ឈ្មោះបង្ហាញលើ QR' : 'QR Display Label'}
              </label>
              <input
                type="text"
                value={form.bakongLabel}
                onChange={(e) => handleFieldChange('bakongLabel', e.target.value)}
                className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
              />
            </div>
          </div>
        </section>

        {/* RoomType Base Rates */}
        <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white">
          <div className="border-b border-[#EADCE2] px-6 py-4">
            <h2 className="text-sm font-semibold text-[#2A2226]">
              {isKm ? 'តម្លៃមូលដ្ឋានតាមប្រភេទបន្ទប់ (RoomType)' : 'RoomType Base Nightly Rates'}
            </h2>
          </div>

          <div className="divide-y divide-[#EADCE2]/70">
            {form.roomRates.map((room) => (
              <div
                key={room.id}
                className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-[#2A2226]">
                    {isKm ? room.nameKm : room.name}
                  </p>
                  <p className="text-xs text-[#8E7A82]">{room.id}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#6E5F66]">USD</span>
                  <input
                    type="number"
                    min="0"
                    value={room.rate}
                    onChange={(e) => handleRateChange(room.id, e.target.value)}
                    className="w-28 rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-1.5 text-right text-sm font-semibold tabular-nums outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </form>
    </div>
  )
}

export default Settings