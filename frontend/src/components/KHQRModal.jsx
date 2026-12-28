import { QRCodeSVG } from 'qrcode.react'
import { X, CheckCircle2 } from 'lucide-react'
import { generateBakongKHQR } from '../utils/khqr'

export default function KHQRModal({
  isOpen,
  onClose,
  onConfirmPaid,
  bookingId = 'BK001',
  amount = 45,
  currency = 'USD',
  bakongAccountId = 'LOTUA PAVILION@aclb', // Replace with your ACLEDA Bakong ID
}) {
  if (!isOpen) return null

  const khqrString = generateBakongKHQR({
    bakongAccountId,
    merchantName: 'Lotus Pavilion',
    merchantCity: 'Phnom Penh',
    amount,
    currency,
    billNumber: bookingId,
  })

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#2A2226]/50 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#EADCE2] bg-white shadow-2xl">
        {/* Bakong Red Header */}
        <div className="flex items-center justify-between bg-[#E1232E] px-5 py-3 text-white">
          <span className="text-sm font-bold tracking-[0.14em] uppercase">
            KHQR
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 text-center">
          <p className="text-xs font-semibold tracking-wider text-[#6E5F66] uppercase">
            Lotus Pavilion
          </p>
          <p className="mt-1 font-serif text-3xl font-bold tabular-nums text-[#2A2226]">
            {currency === 'USD'
              ? `$${Number(amount).toFixed(2)}`
              : `${Math.round(Number(amount)).toLocaleString()} ៛`}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8E7A82]">
            Booking #{bookingId} • {bakongAccountId}
          </p>

          <div className="mx-auto my-5 inline-flex rounded-2xl border-2 border-[#EADCE2] bg-white p-3">
            <QRCodeSVG value={khqrString} size={200} level="M" />
          </div>

          <p className="text-xs text-[#6E5F66]">
            Scan with ACLEDA, ABA, Wing, or any Bakong app
          </p>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-[#EADCE2] py-2.5 text-xs font-semibold text-[#6E5F66] hover:bg-[#FAF7F8]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onConfirmPaid?.(bookingId)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E54] py-2.5 text-xs font-semibold text-white hover:bg-[#175440]"
            >
              <CheckCircle2 size={15} />
              <span>Mark as Paid</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}