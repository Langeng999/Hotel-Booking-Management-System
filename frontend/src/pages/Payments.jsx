import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Plus,
  Printer,
  QrCode,
  Search,
  Wallet,
  X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useLanguage } from '../context/LanguageContext'
import PaymentReceiptSlip from '../components/PaymentReceiptSlip'

// Replace with your real Bakong account ID (e.g. yourname@acleda or yourname@wing)
const HOTEL_BAKONG_ID = 'lotuspavilion@bkrt'
const HOTEL_NAME = 'Lotus Pavilion'
const HOTEL_INFO = {
  name: HOTEL_NAME,
  address: 'National Road 6A, Phnom Penh',
  phone: '+855 23 000 000',
}

function buildKhqrPreviewPayload({ amount, reservationId }) {
  const formattedAmount = Number(amount || 0).toFixed(2)
  return `KHQR|ACC:${HOTEL_BAKONG_ID}|NAME:${HOTEL_NAME}|AMT:${formattedAmount}|CCY:USD|REF:${reservationId}`
}

const INITIAL_PAYMENTS = [
  {
    PaymentID: 'PAY-201',
    ReservationID: 'RES-101',
    GuestName: 'Sok Dara',
    TotalAmount: 225,
    AmountPaid: 225,
    LastPaymentAmount: 225,
    TenderedAmount: 225,
    Method: 'KHQR',
    MethodKm: 'KHQR',
    Status: 'Paid',
    UpdatedAt: '2026-12-26',
  },
  {
    PaymentID: 'PAY-202',
    ReservationID: 'RES-102',
    GuestName: 'Elena Rostova',
    TotalAmount: 240,
    AmountPaid: 240,
    LastPaymentAmount: 240,
    TenderedAmount: 240,
    Method: 'Bank Transfer',
    MethodKm: 'ផ្ទេរប្រាក់ធនាគារ',
    Status: 'Paid',
    UpdatedAt: '2026-12-27',
  },
  {
    PaymentID: 'PAY-203',
    ReservationID: 'RES-103',
    GuestName: 'Bopha Meas',
    TotalAmount: 450,
    AmountPaid: 150,
    LastPaymentAmount: 150,
    TenderedAmount: 150,
    Method: 'Cash',
    MethodKm: 'សាច់ប្រាក់',
    Status: 'Partial',
    UpdatedAt: '2026-12-27',
  },
  {
    PaymentID: 'PAY-204',
    ReservationID: 'RES-104',
    GuestName: 'Marcus Chen',
    TotalAmount: 290,
    AmountPaid: 290,
    LastPaymentAmount: 290,
    TenderedAmount: 290,
    Method: 'Cash',
    MethodKm: 'សាច់ប្រាក់',
    Status: 'Paid',
    UpdatedAt: '2026-12-25',
  },
  {
    PaymentID: 'PAY-205',
    ReservationID: 'RES-105',
    GuestName: 'Chan Lina',
    TotalAmount: 170,
    AmountPaid: 0,
    LastPaymentAmount: 0,
    TenderedAmount: 0,
    Method: 'Cash',
    MethodKm: 'សាច់ប្រាក់',
    Status: 'Unpaid',
    UpdatedAt: '2026-12-27',
  },
]

const STATUS_FILTERS = ['All', 'Paid', 'Partial', 'Unpaid']

const STATUS_STYLE = {
  Paid: 'border-[#C5E5D6] bg-[#E6F4EE] text-[#1F6E54]',
  Partial: 'border-[#F2DCB8] bg-[#FDF3E3] text-[#8A5A14]',
  Unpaid: 'border-[#F1C6CE] bg-[#FBE8EC] text-[#9E2A3B]',
}

function MethodBadge({ method, label }) {
  const Icon =
    method === 'KHQR'
      ? QrCode
      : method === 'Bank Transfer'
        ? Building2
        : Banknote

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-2.5 py-1 text-xs font-medium text-[#5B4D54]">
      <Icon size={12} className="text-[#C96A88]" />
      <span>{label}</span>
    </span>
  )
}

function Payments() {
  const { lang, t } = useLanguage()
  const isKm = lang === 'km'

  const [payments, setPayments] = useState(INITIAL_PAYMENTS)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [recordTarget, setRecordTarget] = useState(null)
  const [addAmount, setAddAmount] = useState('')
  const [tenderedAmount, setTenderedAmount] = useState('')
  const [method, setMethod] = useState('Cash')

  // One-click direct print state (no second modal)
  const [printingRow, setPrintingRow] = useState(null)
  const isPrintingRef = useRef(false)

  const triggerDirectPrint = (row) => {
    if (!row) return
    isPrintingRef.current = true
    setPrintingRow(row)
  }

  useEffect(() => {
    if (!printingRow || !isPrintingRef.current) return

    const afterPrint = () => {
      isPrintingRef.current = false
      setPrintingRow(null)
      window.removeEventListener('afterprint', afterPrint)
    }

    window.addEventListener('afterprint', afterPrint)
    const frame = requestAnimationFrame(() => {
      window.print()
    })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('afterprint', afterPrint)
    }
  }, [printingRow])

  const summary = useMemo(() => {
    const totalBilled = payments.reduce((sum, p) => sum + p.TotalAmount, 0)
    const totalCollected = payments.reduce((sum, p) => sum + p.AmountPaid, 0)
    const totalPending = payments.reduce(
      (sum, p) => sum + Math.max(0, p.TotalAmount - p.AmountPaid),
      0
    )
    const collectionRate =
      totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0
    return { totalBilled, totalCollected, totalPending, collectionRate }
  }, [payments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return payments.filter((row) => {
      const matchesStatus =
        statusFilter === 'All' || row.Status === statusFilter
      const matchesQuery =
        !q ||
        row.PaymentID.toLowerCase().includes(q) ||
        row.ReservationID.toLowerCase().includes(q) ||
        row.GuestName.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [payments, search, statusFilter])

  const openRecordModal = (row) => {
    const remaining = Math.max(0, row.TotalAmount - row.AmountPaid)
    const defaultAmt = remaining > 0 ? String(remaining) : ''
    setRecordTarget(row)
    setAddAmount(defaultAmt)
    setTenderedAmount(defaultAmt)
    setMethod(row.Method || 'Cash')
  }

  const handleRecordPayment = (e) => {
    e.preventDefault()
    if (!recordTarget) return

    const amount = Number(addAmount)
    if (!(amount > 0)) return

    const rawTendered =
      method === 'Cash' && tenderedAmount !== ''
        ? Number(tenderedAmount)
        : amount
    const effectiveTendered = Math.max(
      amount,
      Number.isFinite(rawTendered) ? rawTendered : amount
    )

    let updatedRow = null

    setPayments((prev) =>
      prev.map((row) => {
        if (row.PaymentID !== recordTarget.PaymentID) return row
        const nextPaid = Math.min(row.TotalAmount, row.AmountPaid + amount)
        const nextStatus =
          nextPaid >= row.TotalAmount
            ? 'Paid'
            : nextPaid > 0
              ? 'Partial'
              : 'Unpaid'
        updatedRow = {
          ...row,
          AmountPaid: nextPaid,
          LastPaymentAmount: amount,
          TenderedAmount: effectiveTendered,
          Status: nextStatus,
          Method: method,
          MethodKm:
            method === 'Cash'
              ? 'សាច់ប្រាក់'
              : method === 'KHQR'
                ? 'KHQR'
                : 'ផ្ទេរប្រាក់ធនាគារ',
          UpdatedAt: '2026-12-27',
        }
        return updatedRow
      })
    )

    setRecordTarget(null)
    setAddAmount('')
    setTenderedAmount('')
  }

  const toSlipPayment = (row) => {
    if (!row) return null
    const slipPaid = row.LastPaymentAmount ?? row.AmountPaid
    return {
      id: row.PaymentID,
      paymentId: row.PaymentID,
      reservationId: row.ReservationID,
      guest: row.GuestName,
      total: row.TotalAmount,
      paid: row.AmountPaid,
      amount: slipPaid,
      tendered: row.TenderedAmount ?? slipPaid,
      method: row.Method,
      status: row.Status,
      items: [
        {
          description: isKm
            ? `ការកក់បន្ទប់ (${row.ReservationID})`
            : `Stay / Booking (${row.ReservationID})`,
          price: row.TotalAmount,
        },
      ],
    }
  }

  const modalRemaining = recordTarget
    ? Math.max(0, recordTarget.TotalAmount - recordTarget.AmountPaid)
    : 0
  const cashChange =
    method === 'Cash' && Number(tenderedAmount) > Number(addAmount)
      ? Number(tenderedAmount) - Number(addAmount)
      : 0

  return (
    <div className="min-h-screen bg-[#FAF7F8] px-4 py-6 text-[#2A2226] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EADCE2] bg-gradient-to-r from-white via-[#FFFDFD] to-[#FDF4F6] px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-serif text-[32px] leading-tight font-bold text-[#2A2226]">
                {t('payments')}
              </h1>
              <span className="rounded-full bg-[#F4DCE3] px-2.5 py-0.5 text-[11px] font-semibold text-[#A84F6B]">
                {summary.collectionRate}% {isKm ? 'ប្រមូលបាន' : 'Collected'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6E5F66]">
              {isKm
                ? 'កត់ត្រាការទូទាត់នៅតុទទួលភ្ញៀវ និងបោះពុម្ពបង្កាន់ដៃភ្លាមៗ'
                : 'Front-desk settlement ledger with 1-click 80mm receipt printing'}
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#EADCE2] bg-white px-4 py-2 text-xs font-medium text-[#8A6A55] shadow-2xs">
            <Wallet size={14} className="text-[#C96A88]" />
            {t('manualDeskOnly')}
          </span>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#EADCE2] bg-white px-6 py-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#6E5F66] uppercase">
              {isKm ? 'ទឹកប្រាក់សរុប' : 'Total Billed'}
            </p>
            <p className="mt-2 font-serif text-4xl font-bold tabular-nums text-[#2A2226]">
              ${summary.totalBilled}
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F3E9ED]">
              <div
                className="h-full rounded-full bg-[#C96A88] transition-all"
                style={{ width: `${summary.collectionRate}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#D7ECE2] bg-white px-6 py-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#1F6E54] uppercase">
              {t('recordedRevenue')}
            </p>
            <p className="mt-2 font-serif text-4xl font-bold tabular-nums text-[#1F6E54]">
              ${summary.totalCollected}
            </p>
            <p className="mt-2 text-xs text-[#5B7A6E]">
              {isKm ? 'អត្រាប្រមូល៖' : 'Collection rate:'} {summary.collectionRate}%
            </p>
          </div>

          <div className="rounded-2xl border border-[#F3E0C6] bg-white px-6 py-5">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#C47A2B] uppercase">
              {t('pendingPayments')}
            </p>
            <p className="mt-2 font-serif text-4xl font-bold tabular-nums text-[#C47A2B]">
              ${summary.totalPending}
            </p>
            <p className="mt-2 text-xs text-[#8A735A]">
              {payments.filter((p) => p.TotalAmount > p.AmountPaid).length}{' '}
              {isKm ? 'វិក្កយបត្រនៅសល់' : 'open balances'}
            </p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#EADCE2] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative max-w-md flex-1">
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
                  ? 'ស្វែងរកលេខទូទាត់ លេខកក់ ឬ ឈ្មោះភ្ញៀវ...'
                  : 'Search payment ID, reservation ID, or guest...'
              }
              className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] py-2.5 pr-4 pl-10 text-sm outline-none transition-colors focus:border-[#C96A88] focus:bg-white"
            />
          </div>

          <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#C96A88] text-white'
                      : 'bg-[#FAF7F8] text-[#6E5F66] hover:bg-[#F4DCE3]/60 hover:text-[#2A2226]'
                  }`}
                >
                  {t(status)}
                </button>
              )
            })}
          </div>
        </div>

        {/* Payments Table */}
        <section className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#EADCE2] px-6 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#2A2226]">
              <CreditCard size={16} className="text-[#C96A88]" />
              <span>{t('payments')}</span>
            </div>
            <span className="rounded-full border border-[#EADCE2] bg-[#FAF7F8] px-3 py-1 text-xs font-semibold text-[#6E5F66]">
              {filtered.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EADCE2] bg-[#FAF7F8] text-[11px] font-semibold tracking-[0.08em] text-[#6E5F66] uppercase">
                  <th className="px-6 py-3.5">{isKm ? 'លេខទូទាត់' : 'Payment ID'}</th>
                  <th className="px-6 py-3.5">{t('resId')}</th>
                  <th className="px-6 py-3.5">{t('guest')}</th>
                  <th className="px-6 py-3.5">{isKm ? 'វិធីទូទាត់' : 'Method'}</th>
                  <th className="px-6 py-3.5">{isKm ? 'បានបង់ / សរុប' : 'Paid / Total'}</th>
                  <th className="px-6 py-3.5">{t('status')}</th>
                  <th className="px-6 py-3.5 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADCE2]/70">
                {filtered.map((row) => {
                  const balance = Math.max(0, row.TotalAmount - row.AmountPaid)
                  const pct =
                    row.TotalAmount > 0
                      ? Math.min(100, Math.round((row.AmountPaid / row.TotalAmount) * 100))
                      : 0

                  return (
                    <tr
                      key={row.PaymentID}
                      className="transition-colors hover:bg-[#FDF7F9]"
                    >
                      <td className="px-6 py-4 font-semibold text-[#A84F6B]">
                        {row.PaymentID}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#2A2226]">
                        {row.ReservationID}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#2A2226]">
                        {row.GuestName}
                      </td>
                      <td className="px-6 py-4">
                        <MethodBadge
                          method={row.Method}
                          label={isKm && row.MethodKm ? row.MethodKm : row.Method}
                        />
                      </td>
                      <td className="px-6 py-4 tabular-nums">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-semibold text-[#2A2226]">
                            ${row.AmountPaid}
                          </span>
                          <span className="text-xs text-[#8E7A82]">
                            / ${row.TotalAmount}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-[#F3E9ED]">
                          <div
                            className={`h-full rounded-full ${
                              pct === 100 ? 'bg-[#1F6E54]' : 'bg-[#C96A88]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {balance > 0 && (
                          <p className="mt-1 text-[11px] font-medium text-[#C47A2B]">
                            {isKm ? 'នៅខ្វះ៖' : 'Due:'} ${balance}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${
                            STATUS_STYLE[row.Status] ||
                            'border-[#EADCE2] bg-[#FAF7F8] text-[#6E5F66]'
                          }`}
                        >
                          {row.Status === 'Paid' && <CheckCircle2 size={12} />}
                          {t(row.Status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {row.AmountPaid > 0 && (
                            <button
                              type="button"
                              onClick={() => triggerDirectPrint(row)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EADCE2] bg-white px-3 py-1.5 text-xs font-semibold text-[#2A2226] transition-colors hover:border-[#C96A88] hover:text-[#A84F6B]"
                            >
                              <Printer size={13} />
                              <span>{isKm ? 'បោះពុម្ព' : 'Print'}</span>
                            </button>
                          )}

                          {balance > 0 && (
                            <button
                              type="button"
                              onClick={() => openRecordModal(row)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#C96A88] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#A84F6B]"
                            >
                              <Plus size={13} />
                              <span>{isKm ? 'កត់ត្រា' : 'Record'}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Record Payment Modal */}
      {recordTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/45 p-4 backdrop-blur-[1px]">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EADCE2] pb-4">
              <div>
                <h2 className="font-serif text-2xl leading-snug font-bold text-[#2A2226]">
                  {isKm ? 'កត់ត្រាការទូទាត់' : 'Record Payment'}
                </h2>
                <p className="text-xs text-[#6E5F66]">
                  {recordTarget.PaymentID} • {recordTarget.ReservationID} •{' '}
                  {recordTarget.GuestName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRecordTarget(null)}
                className="cursor-pointer rounded-lg p-1 text-[#6E5F66] hover:bg-[#FAF7F8]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="mt-4 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-4 py-3 text-xs">
                <span className="text-[#6E5F66]">
                  {isKm ? 'នៅសល់ត្រូវបង់៖' : 'Remaining balance:'}
                </span>
                <strong className="font-serif text-lg text-[#A84F6B]">
                  ${modalRemaining}
                </strong>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'ចំនួនទឹកប្រាក់ (USD)' : 'Amount (USD)'}
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const half = String(Math.max(1, Math.round(modalRemaining / 2)))
                        setAddAmount(half)
                        setTenderedAmount(half)
                      }}
                      className="cursor-pointer rounded-md border border-[#EADCE2] bg-[#FAF7F8] px-2 py-0.5 text-[11px] font-medium text-[#6E5F66] hover:border-[#C96A88]"
                    >
                      50%
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddAmount(String(modalRemaining))
                        setTenderedAmount(String(modalRemaining))
                      }}
                      className="cursor-pointer rounded-md border border-[#EADCE2] bg-[#FAF7F8] px-2 py-0.5 text-[11px] font-medium text-[#A84F6B] hover:border-[#C96A88]"
                    >
                      {isKm ? 'គ្រប់ចំនួន' : 'Full'}
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, modalRemaining)}
                  required
                  value={addAmount}
                  onChange={(e) => {
                    const val = e.target.value
                    setAddAmount(val)
                    setTenderedAmount(val)
                  }}
                  className="w-full rounded-xl border border-[#EADCE2] bg-[#FAF7F8] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#C96A88] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2A2226]">
                  {isKm ? 'វិធីទូទាត់' : 'Payment Method'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'Cash', label: isKm ? 'សាច់ប្រាក់' : 'Cash', Icon: Banknote },
                    { value: 'KHQR', label: 'KHQR', Icon: QrCode },
                    {
                      value: 'Bank Transfer',
                      label: isKm ? 'ធនាគារ' : 'Transfer',
                      Icon: Building2,
                    },
                  ].map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMethod(value)}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        method === value
                          ? 'border-[#C96A88] bg-[#FDF4F6] text-[#A84F6B]'
                          : 'border-[#EADCE2] bg-white text-[#6E5F66] hover:bg-[#FAF7F8]'
                      }`}
                    >
                      <Icon size={14} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {method === 'Cash' && Number(addAmount) > 0 && (
                <div className="rounded-xl border border-[#EADCE2] bg-[#FAF7F8] p-3">
                  <label className="mb-1 block text-xs font-semibold text-[#2A2226]">
                    {isKm ? 'ប្រាក់ទទួលពីភ្ញៀវ (USD)' : 'Cash Received (USD)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={Number(addAmount)}
                    value={tenderedAmount}
                    onChange={(e) => setTenderedAmount(e.target.value)}
                    className="w-full rounded-lg border border-[#EADCE2] bg-white px-3 py-2 text-sm outline-none focus:border-[#C96A88]"
                  />
                  {cashChange > 0 && (
                    <p className="mt-2 flex justify-between text-xs font-semibold text-[#1F6E54]">
                      <span>{isKm ? 'ប្រាក់អាប់ត្រូវប្រគល់៖' : 'Change due:'}</span>
                      <span>${cashChange.toFixed(2)}</span>
                    </p>
                  )}
                </div>
              )}

              {method === 'KHQR' && Number(addAmount) > 0 && (
                <div className="flex flex-col items-center rounded-2xl border border-[#EADCE2] bg-[#FAF7F8] p-4 text-center">
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#C96A88] px-3 py-0.5 text-[11px] font-semibold text-white">
                    KHQR • Bakong
                  </div>
                  <div className="rounded-xl border border-[#EADCE2] bg-white p-3 shadow-2xs">
                    <QRCodeSVG
                      value={buildKhqrPreviewPayload({
                        amount: addAmount,
                        reservationId: recordTarget.ReservationID,
                      })}
                      size={148}
                      level="M"
                    />
                  </div>
                  <p className="mt-2.5 text-sm font-bold text-[#2A2226]">
                    {HOTEL_NAME}
                  </p>
                  <p className="text-[11px] text-[#8E7A82]">{HOTEL_BAKONG_ID}</p>
                  <p className="mt-1 text-base font-bold tabular-nums text-[#A84F6B]">
                    ${Number(addAmount).toFixed(2)} USD
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRecordTarget(null)}
                  className="cursor-pointer rounded-xl border border-[#EADCE2] px-4 py-2 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
                >
                  {t('cancelBtn')}
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-[#C96A88] px-5 py-2 text-xs font-semibold text-white hover:bg-[#A84F6B]"
                >
                  {isKm ? 'រក្សាទុក' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Direct 1-click Thermal Print Target */}
      {printingRow && (
        <div className="hidden print:block">
          <PaymentReceiptSlip
            payment={toSlipPayment(printingRow)}
            hotel={HOTEL_INFO}
            lang={lang}
          />
        </div>
      )}
    </div>
  )
}

export default Payments