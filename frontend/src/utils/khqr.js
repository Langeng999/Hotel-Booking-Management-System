// Standard CRC-16/CCITT-FALSE required by Bakong EMVCo KHQR
function crc16(str) {
  let crc = 0xffff
  for (let i = 0; i < str.length; i += 1) {
    crc ^= str.charCodeAt(i) << 8
    for (let j = 0; j < 8; j += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff
      } else {
        crc = (crc << 1) & 0xffff
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

function tlv(id, value) {
  const len = String(value.length).padStart(2, '0')
  return `${id}${len}${value}`
}

export function generateBakongKHQR({
  bakongAccountId, // e.g. 'your_name@aclb'
  merchantName = 'Lotus Pavilion',
  merchantCity = 'Phnom Penh',
  amount,
  currency = 'USD', // 'USD' or 'KHR'
  billNumber = '',
}) {
  const isUsd = currency === 'USD'
  const currencyCode = isUsd ? '840' : '116'
  const formattedAmount =
    amount !== undefined && amount !== null && Number(amount) > 0
      ? isUsd
        ? Number(amount).toFixed(2)
        : String(Math.round(Number(amount)))
      : null

  // Tag 29: Merchant Account Information (Individual Bakong Account)
  const merchantAccountInfo = tlv('29', tlv('00', bakongAccountId))

  // Tag 62: Additional Data (Bill / Booking ID)
  const additionalData = billNumber
    ? tlv('62', tlv('01', String(billNumber).slice(0, 25)))
    : ''

  let payload = ''
  payload += tlv('00', '01') // Payload Format Indicator
  payload += tlv('01', formattedAmount ? '12' : '11') // 12 = Dynamic (with amount), 11 = Static
  payload += merchantAccountInfo
  payload += tlv('52', '5999') // Merchant Category Code
  payload += tlv('53', currencyCode) // 840 = USD, 116 = KHR
  if (formattedAmount) {
    payload += tlv('54', formattedAmount)
  }
  payload += tlv('58', 'KH') // Country Code
  payload += tlv('59', merchantName.slice(0, 25))
  payload += tlv('60', merchantCity.slice(0, 15))
  payload += additionalData
  payload += '6304' // CRC tag + length

  return payload + crc16(payload)
}