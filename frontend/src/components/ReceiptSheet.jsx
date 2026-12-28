import { useLanguage } from '../context/LanguageContext'

function ReceiptSheet({ receipt }) {
  const { lang } = useLanguage()
  const isKm = lang === 'km'

  if (!receipt) return null

  const items = receipt.items || []
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.unitPrice || 0),
    0
  )
  const taxRate = receipt.taxRate ?? 0.0625
  const taxAmount = Number((subtotal * taxRate).toFixed(2))
  const total = Number((subtotal + taxAmount).toFixed(2))

  return (
    <div className="receipt-sheet mx-auto w-full max-w-[794px] bg-white px-8 py-10 text-[#111111] sm:px-12">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111111]">
            {receipt.hotelName || 'Lotus Pavilion'}
          </h1>
          <p className="mt-2 text-[13px] leading-snug text-[#111111]">
            {receipt.hotelAddress || 'National Road 6A, Phnom Penh'}
          </p>
          <p className="text-[13px] leading-snug text-[#111111]">
            {receipt.hotelCityLine || 'Cambodia • +855 23 000 000'}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[22px] font-bold tracking-wide text-[#111111] uppercase">
            {isKm ? 'វិក្កយបត្រ' : 'RECEIPT'}
          </p>
        </div>
      </div>

      {/* Metadata Row */}
      <div className="mt-10 grid grid-cols-1 gap-6 text-[13px] leading-snug sm:grid-cols-3">
        <div>
          <p className="font-bold text-[#111111]">
            {isKm ? 'ទូទាត់ដោយ' : 'Bill To'}
          </p>
          <p className="mt-1.5">{receipt.billToName || '-'}</p>
          {receipt.billToLine1 && <p>{receipt.billToLine1}</p>}
          {receipt.billToLine2 && <p>{receipt.billToLine2}</p>}
        </div>

        <div>
          <p className="font-bold text-[#111111]">
            {isKm ? 'ព័ត៌មានបន្ទប់' : 'Stay / Room'}
          </p>
          <p className="mt-1.5">{receipt.roomInfo || '-'}</p>
          {receipt.stayLine1 && <p>{receipt.stayLine1}</p>}
          {receipt.stayLine2 && <p>{receipt.stayLine2}</p>}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 sm:justify-self-end">
          <span className="text-right font-bold">
            {isKm ? 'លេខវិក្កយបត្រ #' : 'Receipt #'}
          </span>
          <span className="text-right tabular-nums">{receipt.receiptNo}</span>

          <span className="text-right font-bold">
            {isKm ? 'កាលបរិច្ឆេទ' : 'Receipt Date'}
          </span>
          <span className="text-right tabular-nums">{receipt.receiptDate}</span>

          <span className="text-right font-bold">
            {isKm ? 'លេខកក់ #' : 'Booking #'}
          </span>
          <span className="text-right tabular-nums">{receipt.bookingNo}</span>

          <span className="text-right font-bold">
            {isKm ? 'កាលបរិច្ឆេទចេញ' : 'Check-out'}
          </span>
          <span className="text-right tabular-nums">{receipt.dueDate}</span>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-9">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#EFEFEF] text-[#111111]">
              <th className="w-20 border border-[#9A9A9A] px-3 py-2 text-center font-bold uppercase">
                {isKm ? 'ចំនួន' : 'QTY'}
              </th>
              <th className="border border-[#9A9A9A] px-3.5 py-2 text-left font-bold uppercase">
                {isKm ? 'បរិយាយ' : 'DESCRIPTION'}
              </th>
              <th className="w-32 border border-[#9A9A9A] px-3 py-2 text-right font-bold uppercase">
                {isKm ? 'តម្លៃឯកតា' : 'UNIT PRICE'}
              </th>
              <th className="w-32 border border-[#9A9A9A] px-3 py-2 text-right font-bold uppercase">
                {isKm ? 'សរុប' : 'AMOUNT'}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const amount = Number(item.qty || 0) * Number(item.unitPrice || 0)
              return (
                <tr key={idx}>
                  <td className="border border-[#B8B8B8] px-3 py-2 text-center tabular-nums">
                    {item.qty}
                  </td>
                  <td className="border border-[#B8B8B8] px-3.5 py-2">
                    {item.description}
                  </td>
                  <td className="border border-[#B8B8B8] px-3 py-2 text-right tabular-nums">
                    {Number(item.unitPrice).toFixed(2)}
                  </td>
                  <td className="border border-[#B8B8B8] px-3 py-2 text-right tabular-nums">
                    {amount.toFixed(2)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Totals Aligned Under UNIT PRICE & AMOUNT */}
        <div className="grid grid-cols-[1fr_8rem_8rem] text-[13px]">
          <div />
          <div className="px-3 py-2 text-right text-[#111111]">
            {isKm ? 'សរុបរង' : 'Subtotal'}
          </div>
          <div className="border-x border-b border-[#B8B8B8] px-3 py-2 text-right tabular-nums">
            {subtotal.toFixed(2)}
          </div>

          <div />
          <div className="px-3 py-2 text-right text-[#111111]">
            {isKm ? 'ពន្ធ' : 'Tax'} {(taxRate * 100).toFixed(2)}%
          </div>
          <div className="border-x border-b border-[#B8B8B8] px-3 py-2 text-right tabular-nums">
            {taxAmount.toFixed(2)}
          </div>

          <div />
          <div className="px-3 py-2.5 text-right text-[15px] font-bold text-[#111111]">
            {isKm ? 'សរុប' : 'TOTAL'}
          </div>
          <div className="border border-[#9A9A9A] bg-[#EFEFEF] px-3 py-2.5 text-right text-[15px] font-bold tabular-nums">
            ${total.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Signature */}
      <div className="mt-8 flex justify-end">
        <div className="w-56 text-center">
          <p className="font-serif text-[28px] leading-none italic text-[#111111]">
            {receipt.signatureName || receipt.billToName || 'Lotus Pavilion'}
          </p>
          <div className="mt-1 border-b border-[#555555]" />
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="mt-24 text-[13px] leading-relaxed text-[#111111]">
        <p className="font-bold">
          {isKm ? 'លក្ខខណ្ឌ និងកំណត់សម្គាល់' : 'Terms & Conditions'}
        </p>
        <p className="mt-1">
          {receipt.termsLine1 ||
            (isKm
              ? 'ការទូទាត់នៅតុទទួលភ្ញៀវ (សាច់ប្រាក់, KHQR, ផ្ទេរប្រាក់ធនាគារ)។'
              : 'Front-desk payment due upon check-in or check-out.')}
        </p>
        <p className="mt-4">
          {receipt.termsLine2 ||
            (isKm
              ? 'សូមទូទាត់ជូន៖ Lotus Pavilion'
              : 'Please make payments payable to: Lotus Pavilion.')}
        </p>
      </div>
    </div>
  )
}

export default ReceiptSheet