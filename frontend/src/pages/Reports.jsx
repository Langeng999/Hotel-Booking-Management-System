import { useMemo, useState } from 'react'
import {
  BarChart3,
  Download,
  Printer,
  TrendingUp,
  BedDouble,
  CalendarCheck2,
  Wallet,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import ReceiptSheet from '../components/ReceiptSheet'

const PERIOD_OPTIONS = ['This Month', 'Last 30 Days', 'This Year']

const REPORT_DATA = {
  'This Month': {
    totalRevenue: 4500,
    pendingBalance: 470,
    totalReservations: 24,
    occupiedRooms: 6,
    totalRooms: 8,
    avgStayNights: 2.6,
    byMethod: [
      { key: 'Cash', labelKm: 'សាច់ប្រាក់', amount: 2150, count: 11, color: '#C96A88' },
      { key: 'KHQR', labelKm: 'KHQR', amount: 1620, count: 9, color: '#C89B7B' },
      { key: 'Bank Transfer', labelKm: 'ផ្ទេរប្រាក់ធនាគារ', amount: 730, count: 4, color: '#1F6E54' },
    ],
    byStatus: [
      { key: 'Checked-In', count: 6, color: '#A84F6B', bg: '#F4DCE3' },
      { key: 'Confirmed', count: 9, color: '#1F6E54', bg: '#E6F4EE' },
      { key: 'Pending', count: 4, color: '#8A5A14', bg: '#FDF3E3' },
      { key: 'Checked-Out', count: 5, color: '#6E5F66', bg: '#F5F2F4' },
    ],
    byRoomType: [
      { name: 'Lotus Deluxe', nameKm: 'បន្ទប់ផ្កាឈូក Deluxe', bookings: 11, nights: 26, revenue: 1950 },
      { name: 'Royal Twin', nameKm: 'បន្ទប់ភ្លោះ Royal', bookings: 8, nights: 18, revenue: 1530 },
      { name: 'Pavilion Suite', nameKm: 'បន្ទប់ស្វីត Pavilion', bookings: 5, nights: 12, revenue: 1440 },
    ],
  },
  'Last 30 Days': {
    totalRevenue: 5120,
    pendingBalance: 320,
    totalReservations: 28,
    occupiedRooms: 7,
    totalRooms: 8,
    avgStayNights: 2.8,
    byMethod: [
      { key: 'Cash', labelKm: 'សាច់ប្រាក់', amount: 2400, count: 13, color: '#C96A88' },
      { key: 'KHQR', labelKm: 'KHQR', amount: 1890, count: 10, color: '#C89B7B' },
      { key: 'Bank Transfer', labelKm: 'ផ្ទេរប្រាក់ធនាគារ', amount: 830, count: 5, color: '#1F6E54' },
    ],
    byStatus: [
      { key: 'Checked-In', count: 7, color: '#A84F6B', bg: '#F4DCE3' },
      { key: 'Confirmed', count: 10, color: '#1F6E54', bg: '#E6F4EE' },
      { key: 'Pending', count: 3, color: '#8A5A14', bg: '#FDF3E3' },
      { key: 'Checked-Out', count: 8, color: '#6E5F66', bg: '#F5F2F4' },
    ],
    byRoomType: [
      { name: 'Lotus Deluxe', nameKm: 'បន្ទប់ផ្កាឈូក Deluxe', bookings: 13, nights: 30, revenue: 2250 },
      { name: 'Royal Twin', nameKm: 'បន្ទប់ភ្លោះ Royal', bookings: 9, nights: 21, revenue: 1785 },
      { name: 'Pavilion Suite', nameKm: 'បន្ទប់ស្វីត Pavilion', bookings: 6, nights: 14, revenue: 1680 },
    ],
  },
  'This Year': {
    totalRevenue: 48600,
    pendingBalance: 980,
    totalReservations: 264,
    occupiedRooms: 6,
    totalRooms: 8,
    avgStayNights: 2.5,
    byMethod: [
      { key: 'Cash', labelKm: 'សាច់ប្រាក់', amount: 22400, count: 121, color: '#C96A88' },
      { key: 'KHQR', labelKm: 'KHQR', amount: 17900, count: 96, color: '#C89B7B' },
      { key: 'Bank Transfer', labelKm: 'ផ្ទេរប្រាក់ធនាគារ', amount: 8300, count: 47, color: '#1F6E54' },
    ],
    byStatus: [
      { key: 'Checked-In', count: 6, color: '#A84F6B', bg: '#F4DCE3' },
      { key: 'Confirmed', count: 14, color: '#1F6E54', bg: '#E6F4EE' },
      { key: 'Pending', count: 5, color: '#8A5A14', bg: '#FDF3E3' },
      { key: 'Checked-Out', count: 239, color: '#6E5F66', bg: '#F5F2F4' },
    ],
    byRoomType: [
      { name: 'Lotus Deluxe', nameKm: 'បន្ទប់ផ្កាឈូក Deluxe', bookings: 122, nights: 280, revenue: 21000 },
      { name: 'Royal Twin', nameKm: 'បន្ទប់ភ្លោះ Royal', bookings: 88, nights: 196, revenue: 16660 },
      { name: 'Pavilion Suite', nameKm: 'បន្ទប់ស្វីត Pavilion', bookings: 54, nights: 118, revenue: 14160 },
    ],
  },
}

const PERIOD_KM = {
  'This Month': 'ខែនេះ',
  'Last 30 Days': '៣០ ថ្ងៃចុងក្រោយ',
  'This Year': 'ឆ្នាំនេះ',
}

const escapeCsvCell = (value) =>
  `"${String(value ?? '').replace(/"/g, '""')}"`

function Reports() {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'
  const [period, setPeriod] = useState('This Month')

  const data = REPORT_DATA[period]

  const occupancyRate = useMemo(() => {
    if (!data.totalRooms) return 0
    return Math.round((data.occupiedRooms / data.totalRooms) * 100)
  }, [data])

  const reportReceipt = useMemo(
    () => ({
      hotelName: 'Lotus Pavilion',
      hotelAddress: 'National Road 6A',
      hotelCityLine: 'Phnom Penh, Cambodia',
      billToName: isKm ? 'គណនេយ្យតុទទួលភ្ញៀវ' : 'Front Desk Accounting',
      billToLine1: 'Lotus Pavilion Management',
      billToLine2: 'Phnom Penh, Cambodia',
      roomInfo: `${isKm ? 'រយៈពេល៖' : 'Period:'} ${isKm ? PERIOD_KM[period] : period}`,
      stayLine1: `${isKm ? 'អត្រាប្រើប្រាស់បន្ទប់៖' : 'Occupancy:'} ${occupancyRate}%`,
      stayLine2: `${isKm ? 'ការកក់សរុប៖' : 'Reservations:'} ${data.totalReservations}`,
      receiptNo: 'RPT-001',
      receiptDate: '27/12/2026',
      bookingNo: period.replace(/\s+/g, '-').toUpperCase(),
      dueDate: '27/12/2026',
      taxRate: 0,
      signatureName: 'Lotus Pavilion',
      items: data.byRoomType.map((r) => ({
        qty: r.bookings,
        description: `${isKm ? r.nameKm : r.name} (${r.nights} ${isKm ? 'យប់' : 'nights'})`,
        unitPrice: Number((r.revenue / Math.max(1, r.bookings)).toFixed(2)),
      })),
    }),
    [data, isKm, occupancyRate, period]
  )

  const handleExportCsv = () => {
    const avgRate = (r) => (r.revenue / Math.max(1, r.bookings)).toFixed(2)
    const totalBookings = data.byRoomType.reduce((s, r) => s + r.bookings, 0)
    const totalNights = data.byRoomType.reduce((s, r) => s + r.nights, 0)
    const totalRoomRevenue = data.byRoomType.reduce((s, r) => s + r.revenue, 0)

    const lines = [
      ['Lotus Pavilion - Revenue & Occupancy Report'],
      ['Period', isKm ? PERIOD_KM[period] : period],
      ['Generated', '27/12/2026'],
      [],
      ['Summary KPIs'],
      ['Metric', 'Value'],
      ['Recorded Revenue (USD)', data.totalRevenue.toFixed(2)],
      ['Pending Balance (USD)', data.pendingBalance.toFixed(2)],
      ['Occupancy Rate (%)', `${occupancyRate}% (${data.occupiedRooms}/${data.totalRooms})`],
      ['Total Reservations', data.totalReservations],
      ['Avg Stay (Nights)', data.avgStayNights],
      [],
      ['Revenue by Payment Method'],
      ['Method', 'Transactions', 'Amount (USD)'],
      ...data.byMethod.map((m) => [isKm ? m.labelKm : m.key, m.count, m.amount.toFixed(2)]),
      [],
      ['Reservations by Status'],
      ['Status', 'Count'],
      ...data.byStatus.map((s) => [t(s.key), s.count]),
      [],
      ['Performance by Room Type'],
      ['Room Type', 'Bookings', 'Total Nights', 'Avg Rate (USD)', 'Revenue (USD)'],
      ...data.byRoomType.map((r) => [
        isKm ? r.nameKm : r.name,
        r.bookings,
        r.nights,
        avgRate(r),
        r.revenue.toFixed(2),
      ]),
      ['TOTAL', totalBookings, totalNights, '', totalRoomRevenue.toFixed(2)],
    ]

    const csvContent =
      '\uFEFF' + lines.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lotus-pavilion-report-${period.toLowerCase().replace(/\s+/g, '-')}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleExportExcel = () => {
    const totalBookings = data.byRoomType.reduce((s, r) => s + r.bookings, 0)
    const totalNights = data.byRoomType.reduce((s, r) => s + r.nights, 0)
    const totalRoomRevenue = data.byRoomType.reduce((s, r) => s + r.revenue, 0)

    const roomRows = data.byRoomType
      .map(
        (r) => `
          <tr>
            <td>${isKm ? r.nameKm : r.name}</td>
            <td style="text-align:center">${r.bookings}</td>
            <td style="text-align:center">${r.nights}</td>
            <td style="text-align:right">$${(r.revenue / Math.max(1, r.bookings)).toFixed(2)}</td>
            <td style="text-align:right">$${r.revenue.toFixed(2)}</td>
          </tr>`
      )
      .join('')

    const methodRows = data.byMethod
      .map(
        (m) => `
          <tr>
            <td>${isKm ? m.labelKm : m.key}</td>
            <td style="text-align:center">${m.count}</td>
            <td style="text-align:right">$${m.amount.toFixed(2)}</td>
          </tr>`
      )
      .join('')

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /></head>
      <body style="font-family: 'Kantumruy Pro', Arial, sans-serif;">
        <h2 style="color:#A84F6B;margin-bottom:4px;">Lotus Pavilion — ${t('reports')}</h2>
        <p style="color:#6E5F66;font-size:12px;margin-top:0;">
          ${isKm ? 'រយៈពេល៖' : 'Period:'} ${isKm ? PERIOD_KM[period] : period} | 27/12/2026
        </p>

        <table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;margin-bottom:16px;">
          <tr style="background:#F4DCE3;color:#A84F6B;font-weight:bold;">
            <th>Revenue</th><th>Pending</th><th>Occupancy</th><th>Reservations</th>
          </tr>
          <tr>
            <td style="text-align:right">$${data.totalRevenue.toFixed(2)}</td>
            <td style="text-align:right">$${data.pendingBalance.toFixed(2)}</td>
            <td style="text-align:center">${occupancyRate}%</td>
            <td style="text-align:center">${data.totalReservations}</td>
          </tr>
        </table>

        <table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;margin-bottom:16px;width:540px;">
          <tr style="background:#FAF7F8;font-weight:bold;">
            <th>Room Type</th><th>Bookings</th><th>Nights</th><th>Avg Rate</th><th>Revenue</th>
          </tr>
          ${roomRows}
          <tr style="background:#FAF7F8;font-weight:bold;">
            <td>TOTAL</td>
            <td style="text-align:center">${totalBookings}</td>
            <td style="text-align:center">${totalNights}</td>
            <td></td>
            <td style="text-align:right">$${totalRoomRevenue.toFixed(2)}</td>
          </tr>
        </table>

        <table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;width:360px;">
          <tr style="background:#FAF7F8;font-weight:bold;">
            <th>Payment Method</th><th>Txns</th><th>Amount</th>
          </tr>
          ${methodRows}
        </table>
      </body></html>`

    const blob = new Blob(['\uFEFF' + html], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lotus-pavilion-report-${period.toLowerCase().replace(/\s+/g, '-')}.xls`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-[#FAF7F8] px-4 py-6 text-[#2A2226] sm:px-6 lg:px-8 print:bg-white print:p-0">
      {/* Screen UI (hidden when printing) */}
      <div className="no-print mx-auto max-w-[1380px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-[32px] leading-snug font-bold text-[#2A2226]">
              {t('reports')}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E5F66]">
              {isKm
                ? 'សេចក្តីសង្ខេបចំណូល អត្រាប្រើប្រាស់បន្ទប់ និងស្ថិតិការកក់'
                : 'Revenue summary, occupancy rate, and reservation breakdown'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-full border border-[#EADCE2] bg-white px-4 py-2 text-xs font-semibold text-[#2A2226] outline-none focus:border-[#C96A88]"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {isKm ? PERIOD_KM[opt] : opt}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EADCE2] bg-white px-4 py-2 text-xs font-semibold text-[#6E5F66] transition-colors hover:bg-[#FDF9FA] hover:text-[#2A2226]"
            >
              <Printer size={14} />
              <span>{isKm ? 'បោះពុម្ព' : 'Print'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#B45373] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#993E5C]"
            >
              <Download size={14} />
              <span>{isKm ? 'ទាញយក CSV' : 'Export CSV'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EADCE2] bg-white px-4 py-2 text-xs font-semibold text-[#A84F6B] transition-colors hover:bg-[#FDF9FA]"
            >
              <Download size={14} />
              <span>{isKm ? 'ទាញយក Excel' : 'Export Excel'}</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                {t('recordedRevenue')}
              </p>
              <TrendingUp size={16} className="text-[#1F6E54]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#2A2226]">
              ${data.totalRevenue.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                {isKm ? 'អត្រាប្រើប្រាស់បន្ទប់' : 'Occupancy Rate'}
              </p>
              <BedDouble size={16} className="text-[#C96A88]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#A84F6B]">
              {occupancyRate}%
            </p>
            <p className="mt-0.5 text-[11px] text-[#8E7A82]">
              {data.occupiedRooms} / {data.totalRooms} {isKm ? 'បន្ទប់' : 'rooms'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                {isKm ? 'ការកក់សរុប' : 'Reservations'}
              </p>
              <CalendarCheck2 size={16} className="text-[#C89B7B]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#2A2226]">
              {data.totalReservations}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8E7A82]">
              {isKm ? `មធ្យម ${data.avgStayNights} យប់` : `Avg ${data.avgStayNights} nights`}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EADCE2] bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                {t('pendingPayments')}
              </p>
              <Wallet size={16} className="text-[#D9822B]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#D9822B]">
              ${data.pendingBalance.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Two-column Breakdown */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Payment Methods */}
          <section className="rounded-2xl border border-[#EADCE2] bg-white p-6">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
              <BarChart3 size={16} className="text-[#C96A88]" />
              <span>{isKm ? 'ចំណូលតាមវិធីទូទាត់' : 'Revenue by Payment Method'}</span>
            </div>

            <div className="space-y-4">
              {data.byMethod.map((item) => {
                const pct = data.totalRevenue
                  ? Math.round((item.amount / data.totalRevenue) * 100)
                  : 0
                return (
                  <div key={item.key}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2A2226]">
                        {isKm ? item.labelKm : item.key}{' '}
                        <span className="font-normal text-[#8E7A82]">
                          ({item.count} {isKm ? 'ប្រតិបត្តិការ' : 'txns'})
                        </span>
                      </span>
                      <span className="font-bold tabular-nums text-[#2A2226]">
                        ${item.amount.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF7F8]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Reservation Status */}
          <section className="rounded-2xl border border-[#EADCE2] bg-white p-6">
            <h2 className="mb-5 text-sm font-semibold text-[#2A2226]">
              {isKm ? 'ស្ថានភាពការកក់បន្ទប់' : 'Reservations by Status'}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {data.byStatus.map((item) => {
                const pct = data.totalReservations
                  ? Math.round((item.count / data.totalReservations) * 100)
                  : 0
                return (
                  <div
                    key={item.key}
                    className="rounded-xl border border-[#EADCE2] p-4"
                    style={{ backgroundColor: item.bg }}
                  >
                    <p className="text-xs font-semibold" style={{ color: item.color }}>
                      {t(item.key)}
                    </p>
                    <p
                      className="mt-1 font-serif text-3xl font-bold tabular-nums"
                      style={{ color: item.color }}
                    >
                      {item.count}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6E5F66]">
                      {pct}% {isKm ? 'នៃការកក់សរុប' : 'of total'}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Room Type Performance Table */}
        <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white">
          <div className="border-b border-[#EADCE2] px-6 py-4">
            <h2 className="text-sm font-semibold text-[#2A2226]">
              {isKm ? 'ប្រសិទ្ធភាពតាមប្រភេទបន្ទប់' : 'Performance by Room Type'}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EADCE2] bg-[#FAF7F8]/70 text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                  <th className="px-6 py-3.5">{isKm ? 'ប្រភេទបន្ទប់' : 'Room Type'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'ចំនួនកក់' : 'Bookings'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'ចំនួនយប់' : 'Total Nights'}</th>
                  <th className="px-6 py-3.5 text-right">{isKm ? 'ចំណូល (USD)' : 'Revenue (USD)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCE2]/70">
                {data.byRoomType.map((row) => (
                  <tr key={row.name} className="hover:bg-[#FDF9FA]">
                    <td className="px-6 py-4 font-semibold text-[#2A2226]">
                      {isKm ? row.nameKm : row.name}
                    </td>
                    <td className="px-6 py-4 tabular-nums text-[#6E5F66]">
                      {row.bookings}
                    </td>
                    <td className="px-6 py-4 tabular-nums text-[#6E5F66]">
                      {row.nights}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold tabular-nums text-[#A84F6B]">
                      ${row.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Printable Receipt View (only visible when printing) */}
      <div className="hidden print:block">
        <ReceiptSheet receipt={reportReceipt} />
      </div>
    </div>
  )
}

export default Reports