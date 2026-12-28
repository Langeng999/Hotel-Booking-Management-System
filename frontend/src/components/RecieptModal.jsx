import { Printer, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import lotusLogo from '../assets/lotus_pavilion.png'

function ReceiptModal({ receipt, onClose }) {
  const { lang } = useLanguage()
  const isKm = lang === 'km'

  if (!receipt) return null

  const subtotal = receipt.items.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.unitPrice || 0),
    0
  )
  const taxRate = receipt.taxRate ?? 0.1
  const taxAmount = Number((subtotal * taxRate).toFixed(2))
  const total = Number((subtotal + taxAmount).toFixed(2))
  const paid = Number(receipt.amountPaid ?? total)
  const balanceDue = Math.max(0, Number((total - paid).toFixed(2)))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2226]/50 p-4 print:static print:block print:bg-white print:p-0">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#EADCE2] bg-white p-6 shadow-xl sm:p-10 print:max-h-none print:overflow-visible print:rounded-none print:border-0 print:p-0 print:shadow-none">
        {/* Toolbar (hidden on print) */}
        <div className="no-print mb-6 flex items-center justify-between border-b border-[#EADCE2] pb-4">
          <span className="text-xs font-semibold text-[#6E5F66]">
            {isKm ? 'មើលវិក្កយបត្រមុនបោះពុម្ព' : 'Receipt Print Preview'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#B45373] px-4 py-2 text-xs font-semibold text-white hover:bg-[#993E5C]"
            >
              <Printer size={14} />
              <span>{isKm ? 'បោះពុម្ព' : 'Print'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#EADCE2] p-2 text-[#6E5F66] hover:bg-[#FAF7F8]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Receipt Sheet (matches sample layout) */}
        <div className="text-[#2A2226]">
          {/* Top Header */}
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-start gap-3">
              <img
                src={lotusLogo}
                alt="Lotus Pavilion"
                className="h-12 w-12 rounded-lg border border-[#EADCE2] object-cover"
              />
              <div>
                <h2 className="font-serif text-xl font-bold text-[#2A2226]">
                  Lotus Pavilion
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#6E5F66]">
                  {isKm
                    ? 'ផ្លូវជាតិលេខ ៦A, រាជធានីភ្នំពេញ, កម្ពុជា'
                    : 'National Road 6A, Phnom Penh, Cambodia'}
                </p>
                <p className="text-xs text-[#6E5F66]">+855 23 000 000</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold tracking-wide text-[#2A2226] uppercase">
                {isKm ? 'វិក្កយបត្រ' : 'RECEIPT'}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6E5F66]">
                {receipt.method || 'Cash'} • {receipt.status || 'Paid'}
              </p>
            </div>
          </div>

          {/* Guest & Receipt Metadata */}
          <div className="mt-8 grid grid-cols-1 gap-6 text-xs sm:grid-cols-3">
            <div>
              <p className="font-bold text-[#2A2226]">
                {isKm ? 'ទូទាត់ដោយ' : 'Bill To'}
              </p>
              <p className="mt-1 font-medium text-[#2A2226]">{receipt.guestName}</p>
              {receipt.guestPhone && (
                <p className="text-[#6E5F66]">{receipt.guestPhone}</p>
              )}
              {receipt.guestEmail && (
                <p className="text-[#6E5F66]">{receipt.guestEmail}</p>
              )}
            </div>

            <div>
              <p className="font-bold text-[#2A2226]">
                {isKm ? 'ព័ត៌មានស្នាក់នៅ' : 'Stay Details'}
              </p>
              <p className="mt-1 text-[#6E5F66]">
                {isKm ? 'បន្ទប់៖' : 'Room:'} {receipt.roomLabel || '-'}
              </p>
              <p className="text-[#6E5F66]">
                {isKm ? 'ចូល៖' : 'Check-in:'} {receipt.checkIn || '-'}
              </p>
              <p className="text-[#6E5F66]">
                {isKm ? 'ចេញ៖' : 'Check-out:'} {receipt.checkOut || '-'}
              </p>
            </div>

            <div className="sm:text-right">
              <div className="space-y-1">
                <p>
                  <span className="font-semibold text-[#2A2226]">
                    {isKm ? 'លេខវិក្កយបត្រ៖' : 'Receipt #:'}{' '}
                  </span>
                  <span className="tabular-nums">{receipt.receiptId}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#2A2226]">
                    {isKm ? 'លេខកក់៖' : 'Reservation #:'}{' '}
                  </span>
                  <span className="tabular-nums">{receipt.reservationId}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#2A2226]">
                    {isKm ? 'កាលបរិច្ឆេទ៖' : 'Date:'}{' '}
                  </span>
                  <span className="tabular-nums">{receipt.date}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-8 overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border border-[#D5C5CC] bg-[#FAF7F8] text-[#2A2226]">
                  <th className="border border-[#D5C5CC] px-3 py-2.5 text-center font-semibold uppercase">
                    {isKm ? 'ចំនួន' : 'QTY'}
                  </th>
                  <th className="border border-[#D5C5CC] px-4 py-2.5 text-left font-semibold uppercase">
                    {isKm ? 'បរិយាយ' : 'DESCRIPTION'}
                  </th>
                  <th className="border border-[#D5C5CC] px-3 py-2.5 text-right font-semibold uppercase">
                    {isKm ? 'តម្លៃឯកតា' : 'UNIT PRICE'}
                  </th>
                  <th className="border border-[#D5C5CC] px-3 py-2.5 text-right font-semibold uppercase">
                    {isKm ? 'សរុប' : 'AMOUNT'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((item, idx) => {
                  const amount = Number(item.qty) * Number(item.unitPrice)
                  return (
                    <tr key={idx}>
                      <td className="border border-[#E5D8DE] px-3 py-2.5 text-center tabular-nums">
                        {item.qty}
                      </td>
                      <td className="border border-[#E5D8DE] px-4 py-2.5">
                        {item.description}
                      </td>
                      <td className="border border-[#E5D8DE] px-3 py-2.5 text-right tabular-nums">
                        {Number(item.unitPrice).toFixed(2)}
                      </td>
                      <td className="border border-[#E5D8DE] px-3 py-2.5 text-right tabular-nums">
                        {amount.toFixed(2)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Box (matches sample right-aligned stack) */}
          <div className="mt-4 flex justify-end">
            <div className="w-full max-w-xs text-xs">
              <div className="flex justify-between border-b border-[#E5D8DE] px-3 py-2">
                <span className="text-[#6E5F66]">
                  {isKm ? 'សរុបរង' : 'Subtotal'}
                </span>
                <span className="tabular-nums">{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-b border-[#E5D8DE] px-3 py-2">
                <span className="text-[#6E5F66]">
                  {isKm ? 'ពន្ធ' : 'Tax'} ({Math.round(taxRate * 100)}%)
                </span>
                <span className="tabular-nums">{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border border-[#D5C5CC] bg-[#FAF7F8] px-3 py-2.5 text-sm font-bold">
                <span>{isKm ? 'សរុបត្រូវបង់' : 'TOTAL'}</span>
                <span className="tabular-nums">${total.toFixed(2)}</span>
              </div>
              {balanceDue > 0 && (
                <div className="mt-1 flex justify-between px-3 py-1.5 text-xs font-semibold text-[#D9822B]">
                  <span>{isKm ? 'នៅខ្វះ' : 'Balance Due'}</span>
                  <span className="tabular-nums">${balanceDue.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Signature & Terms */}
          <div className="mt-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="max-w-md text-xs text-[#6E5F66]">
              <p className="font-bold text-[#2A2226]">
                {isKm ? 'លក្ខខណ្ឌ និងកំណត់សម្គាល់' : 'Terms & Conditions'}
              </p>
              <p className="mt-1">
                {isKm
                  ? 'សូមអរគុណសម្រាប់ការស្នាក់នៅ Lotus Pavilion។ ការទូទាត់នៅតុទទួលភ្ញៀវ (សាច់ប្រាក់, KHQR, ផ្ទេរប្រាក់ធនាគារ)។'
                  : 'Thank you for staying at Lotus Pavilion. Front-desk settlement via Cash, KHQR, or Bank Transfer.'}
              </p>
            </div>

            <div className="w-52 text-center">
              <div className="border-b border-[#2A2226] pb-6 font-serif italic text-base text-[#6E5F66]">
                {receipt.guestName}
              </div>
              <p className="mt-1.5 text-[11px] text-[#6E5F66]">
                {isKm ? 'ហត្ថលេខាភ្ញៀវ' : 'Guest Signature'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReceiptModal