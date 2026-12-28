import { useMemo, useState } from 'react'
import { Plus, Search, Users, Phone, Mail, CreditCard, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

const INITIAL_GUESTS = [
  {
    GuestID: 1,
    GuestName: 'Sok Dara',
    PhoneNumber: '+855 12 345 678',
    Email: 'sok.dara@example.com',
    IDNumber: '010234567',
    Nationality: 'Cambodian',
    NationalityKm: 'ខ្មែរ',
    Stays: 4,
    TotalSpent: 980,
    LastStay: '2026-12-26',
  },
  {
    GuestID: 2,
    GuestName: 'Elena Rostova',
    PhoneNumber: '+855 77 321 904',
    Email: 'elena.r@example.com',
    IDNumber: 'P9842104',
    Nationality: 'International',
    NationalityKm: 'បរទេស',
    Stays: 2,
    TotalSpent: 540,
    LastStay: '2026-12-27',
  },
  {
    GuestID: 3,
    GuestName: 'Bopha Meas',
    PhoneNumber: '+855 96 555 210',
    Email: 'bopha.meas@example.com',
    IDNumber: '020876543',
    Nationality: 'Cambodian',
    NationalityKm: 'ខ្មែរ',
    Stays: 5,
    TotalSpent: 1450,
    LastStay: '2026-12-27',
  },
  {
    GuestID: 4,
    GuestName: 'Marcus Chen',
    PhoneNumber: '+855 10 888 432',
    Email: 'm.chen@example.com',
    IDNumber: 'E4491028',
    Nationality: 'International',
    NationalityKm: 'បរទេស',
    Stays: 1,
    TotalSpent: 290,
    LastStay: '2026-12-25',
  },
  {
    GuestID: 5,
    GuestName: 'Chan Lina',
    PhoneNumber: '+855 89 441 920',
    Email: 'chan.lina@example.com',
    IDNumber: '010998877',
    Nationality: 'Cambodian',
    NationalityKm: 'ខ្មែរ',
    Stays: 3,
    TotalSpent: 620,
    LastStay: '2026-12-29',
  },
]

function Customers() {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const [guests, setGuests] = useState(INITIAL_GUESTS)
  const [search, setSearch] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)

  const [guestName, setGuestName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [idNumber, setIdNumber] = useState('')
  const [nationality, setNationality] = useState('Cambodian')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return guests
    return guests.filter(
      (g) =>
        g.GuestName.toLowerCase().includes(q) ||
        g.PhoneNumber.toLowerCase().includes(q) ||
        (g.Email || '').toLowerCase().includes(q) ||
        (g.IDNumber || '').toLowerCase().includes(q)
    )
  }, [guests, search])

  const resetModal = () => {
    setGuestName('')
    setPhone('')
    setEmail('')
    setIdNumber('')
    setNationality('Cambodian')
    setIsAddOpen(false)
  }

  const handleAddGuest = (e) => {
    e.preventDefault()
    if (!guestName.trim()) return

    const created = {
      GuestID: Date.now(),
      GuestName: guestName.trim(),
      PhoneNumber: phone.trim() || '-',
      Email: email.trim() || '-',
      IDNumber: idNumber.trim() || '-',
      Nationality: nationality,
      NationalityKm: nationality === 'Cambodian' ? 'ខ្មែរ' : 'បរទេស',
      Stays: 0,
      TotalSpent: 0,
      LastStay: '-',
    }

    setGuests((prev) => [created, ...prev])
    resetModal()
  }

  return (
    <div className="bg-[#FAF7F8] px-4 py-6 text-[#2A2226] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {t('customers')}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'បញ្ជីភ្ញៀវ ព័ត៌មានទំនាក់ទំនង និងប្រវត្តិស្នាក់នៅ'
                : 'Guest directory, contact details, and stay history'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#B45373] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#993E5C]"
          >
            <Plus size={16} strokeWidth={2.4} />
            <span>{isKm ? 'បន្ថែមភ្ញៀវថ្មី' : 'Add Guest'}</span>
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-6 py-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
              {isKm ? 'ភ្ញៀវសរុប' : 'Total Guests'}
            </p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#2A2226]">
              {guests.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-6 py-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
              {isKm ? 'ភ្ញៀវខ្មែរ' : 'Local Guests'}
            </p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#A84F6B]">
              {guests.filter((g) => g.Nationality === 'Cambodian').length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-6 py-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
              {isKm ? 'ភ្ញៀវបរទេស' : 'International'}
            </p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#1F6E54]">
              {guests.filter((g) => g.Nationality !== 'Cambodian').length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="rounded-2xl border border-[#EADCE2] bg-white p-4">
          <div className="relative max-w-md">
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
                  ? 'ស្វែងរកឈ្មោះ លេខទូរស័ព្ទ ឬ អត្តសញ្ញាណប័ណ្ណ...'
                  : 'Search name, phone, email, or ID...'
              }
              className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
            />
          </div>
        </div>

        {/* Guests Table */}
        <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white">
          <div className="flex items-center justify-between border-b border-[#EADCE2] px-6 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
              <Users size={16} className="text-[#C96A88]" />
              <span>{t('customers')}</span>
            </div>
            <span className="rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-3 py-1 text-xs font-medium text-[#6E5F66]">
              {filtered.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EADCE2] bg-[#FAF7F8]/70 text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                  <th className="px-6 py-3.5">{isKm ? 'ឈ្មោះភ្ញៀវ' : 'Guest Name'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'ទំនាក់ទំនង' : 'Contact'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'លេខអត្តសញ្ញាណ' : 'ID / Passport'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'ប្រភេទ' : 'Type'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'ចំនួនស្នាក់នៅ' : 'Stays'}</th>
                  <th className="px-6 py-3.5 text-right">{isKm ? 'ចំណាយសរុប' : 'Total Spent'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCE2]/70">
                {filtered.map((guest) => (
                  <tr key={guest.GuestID} className="hover:bg-[#FDF9FA]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#2A2226]">{guest.GuestName}</p>
                      <p className="text-[11px] text-[#8E7A82]">
                        {isKm ? 'ស្នាក់នៅចុងក្រោយ៖' : 'Last stay:'} {guest.LastStay}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-[#6E5F66]">
                      <div className="flex items-center gap-1.5">
                        <Phone size={12} className="text-[#C96A88]" />
                        <span>{guest.PhoneNumber}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Mail size={12} className="text-[#C89B7B]" />
                        <span>{guest.Email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs tabular-nums text-[#6E5F66]">
                      <div className="inline-flex items-center gap-1.5">
                        <CreditCard size={13} className="text-[#8E7A82]" />
                        <span>{guest.IDNumber}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          guest.Nationality === 'Cambodian'
                            ? 'bg-[#F4DCE3] text-[#A84F6B]'
                            : 'bg-[#E6F4EE] text-[#1F6E54]'
                        }`}
                      >
                        {isKm ? guest.NationalityKm : guest.Nationality}
                      </span>
                    </td>
                    <td className="px-6 py-4 tabular-nums text-[#2A2226]">
                      {guest.Stays}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold tabular-nums text-[#A84F6B]">
                      ${guest.TotalSpent}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add Guest Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EADCE2] pb-4">
              <div>
                <h2 className="font-serif text-2xl leading-snug font-bold text-[#2A2226]">
                  {isKm ? 'បន្ថែមភ្ញៀវថ្មី' : 'Add New Guest'}
                </h2>
                <p className="text-xs text-[#6E5F66]">
                  {isKm ? 'រក្សាទុកក្នុងតារាង Guest' : 'Creates a new Guest record'}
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

            <form onSubmit={handleAddGuest} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                  {isKm ? 'ឈ្មោះពេញ' : 'Full Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'លេខទូរស័ព្ទ' : 'Phone Number'}
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+855 ..."
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'លេខអត្តសញ្ញាណ / លិខិតឆ្លងដែន' : 'ID / Passport'}
                  </label>
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'អ៊ីមែល' : 'Email'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'សញ្ជាតិ' : 'Type'}
                  </label>
                  <select
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                  >
                    <option value="Cambodian">{isKm ? 'ខ្មែរ' : 'Cambodian'}</option>
                    <option value="International">
                      {isKm ? 'បរទេស' : 'International'}
                    </option>
                  </select>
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
                  {isKm ? 'រក្សាទុក' : 'Save Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers