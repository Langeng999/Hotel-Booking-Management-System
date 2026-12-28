import React from 'react'

function BarcodeSlip({ code }) {
  const seed = String(code || 'PAY-000')
  const bars = Array.from({ length: 38 }, (_, i) => {
    const ch = seed.charCodeAt(i % seed.length)
    const wide = (ch + i * 3) % 3 === 0
    const gap = (ch + i) % 4 === 0 ? 2 : 1
    return { width: wide ? 3 : 1.5, gap }
  })

  return (
    <div className="mt-4 flex flex-col items-center">
      <div className="flex h-10 items-stretch justify-center">
        {bars.map((b, idx) => (
          <span
            key={idx}
            className="bg-[#2A2226]"
            style={{ width: `${b.width}px`, marginRight: `${b.gap}px` }}
          />
        ))}
      </div>
      <span className="mt-1.5 font-mono text-[10px] tracking-[0.26em] text-[#6E5F66]">
        {code}
      </span>
    </div>
  )
}

export default function PaymentReceiptSlip({ payment, hotel, lang = 'en' }) {
  if (!payment) return null

  const isKm = lang === 'km'
  const hotelName = (hotel?.hotelName || hotel?.name || 'LOTUS PAVILION').toUpperCase()
  const total = Number(payment.total ?? payment.amount ?? 0)
  const paid = Number(payment.paid ?? payment.amount ?? 0)
  const balance = Math.max(0, total - paid)
  const tendered = Number(payment.tendered ?? paid)
  const change = payment.method === 'Cash' ? Math.max(0, tendered - paid) : 0
  const receiptCode = payment.id || payment.paymentId || 'PAY-000'
  const printedDate = new Date().toLocaleDateString(isKm ? 'km-KH' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const items =
    Array.isArray(payment.items) && payment.items.length > 0
      ? payment.items
      : [
          {
            description: isKm
              ? `ការកក់បន្ទប់ (${payment.reservationId || 'RES'})`
              : `Stay / Booking (${payment.reservationId || 'RES'})`,
            price: total,
          },
        ]

  return (
    <div className="payment-slip-print mx-auto w-[302px] bg-white px-5 py-6 font-mono text-[11.5px] leading-relaxed text-[#2A2226] shadow-md">
      {/* Header */}
      <div className="text-center">
        <img
          src="/logo.png"
          alt={hotelName}
          className="mx-auto mb-2 h-11 w-11 rounded-full object-cover grayscale contrast-125"
        />
        <div className="text-[15px] font-bold tracking-[0.18em]">
          {hotelName}
        </div>
        {hotel?.address && (
          <div className="mt-0.5 text-[10px] text-[#555]">
            {hotel.address}
          </div>
        )}
        {hotel?.phone && (
          <div className="text-[10px] text-[#555]">
            {isKm ? 'ទូរស័ព្ទ៖ ' : 'Tel: '}
            {hotel.phone}
          </div>
        )}
      </div>

      {/* Receipt Title Band */}
      <div className="my-3.5 border-y border-dashed border-[#2A2226] py-1.5 text-center text-[11px] font-bold tracking-[0.22em]">
        {isKm ? 'បង្កាន់ដៃទទួលប្រាក់' : 'OFFICIAL RECEIPT'}
      </div>

      {/* Meta Grid */}
      <div className="mb-3 space-y-1 text-[10.5px]">
        <div className="flex justify-between">
          <span className="text-[#666]">{isKm ? 'លេខបង្កាន់ដៃ' : 'RECEIPT NO'}</span>
          <span className="font-bold">{receiptCode}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#666]">{isKm ? 'កាលបរិច្ឆេទ' : 'DATE'}</span>
          <span>{printedDate}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#666]">{isKm ? 'លេខកក់' : 'BOOKING'}</span>
          <span>{payment.reservationId || '-'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#666]">{isKm ? 'ភ្ញៀវ' : 'GUEST'}</span>
          <span className="font-semibold">{payment.guest || '-'}</span>
        </div>
      </div>

      {/* Items Header */}
      <div className="flex justify-between border-y border-[#2A2226] py-1 text-[10px] font-bold tracking-[0.1em]">
        <span>{isKm ? 'បរិយាយ' : 'DESCRIPTION'}</span>
        <span>{isKm ? 'តម្លៃ (USD)' : 'AMOUNT'}</span>
      </div>

      {/* Line Items */}
      <div className="my-2.5 space-y-1.5 text-[11px]">
        {items.map((item, i) => (
          <div key={i} className="flex items-start justify-between gap-3">
            <span className="break-words">{item.description}</span>
            <span className="shrink-0 tabular-nums">
              ${Number(item.price).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="space-y-1 border-t border-dashed border-[#666] pt-2.5 text-[11px]">
        <div className="flex items-baseline justify-between text-[15px] font-bold">
          <span>{isKm ? 'សរុប' : 'TOTAL'}</span>
          <span className="tabular-nums">${total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-[#444]">
          <span>{isKm ? 'បានបង់' : `PAID (${payment.method || 'Cash'})`}</span>
          <span className="tabular-nums">${paid.toFixed(2)}</span>
        </div>
        {payment.method === 'Cash' && change > 0 && (
          <div className="flex justify-between text-[#444]">
            <span>{isKm ? 'ប្រាក់អាប់' : 'CHANGE'}</span>
            <span className="tabular-nums">${change.toFixed(2)}</span>
          </div>
        )}
        {balance > 0 && (
          <div className="flex justify-between border-t border-dotted border-[#999] pt-1 font-bold">
            <span>{isKm ? 'នៅខ្វះ' : 'BALANCE DUE'}</span>
            <span className="tabular-nums">${balance.toFixed(2)}</span>
          </div>
        )}
      </div>

      {/* Status Stamp */}
      <div className="mt-3.5 text-center">
        <span className="inline-block border border-[#2A2226] px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] uppercase">
          {payment.status || 'Paid'}
        </span>
      </div>

      {/* Footer */}
      <div className="mt-3.5 border-t border-dashed border-[#2A2226] pt-3 text-center">
        <div className="text-[11px] font-bold tracking-[0.16em]">
          {isKm ? 'សូមអរគុណដែលបានជ្រើសរើសយើងខ្ញុំ!' : 'THANK YOU FOR STAYING WITH US'}
        </div>
        <div className="mt-0.5 text-[9.5px] text-[#666]">
          {isKm ? 'សូមរក្សាទុកបង្កាន់ដៃនេះជាភស្តុតាង' : 'Please keep this slip for your records'}
        </div>
      </div>

      <BarcodeSlip code={receiptCode} />
    </div>
  )
}