// Siklus pesanan: Belum Bayar → Dikemas → Dikirim → Selesai, atau Dibatalkan.
export const PAY_LIMIT = 15 * 60 * 1000

export const ORDER_TABS = [
  ['unpaid', 'Belum Bayar'], ['packed', 'Dikemas'], ['shipped', 'Dikirim'], ['done', 'Selesai'], ['cancelled', 'Dibatalkan'],
]
export const TAB_LABEL = Object.fromEntries(ORDER_TABS)

export const payLeft = (o, now = Date.now()) => Math.max(0, Math.ceil((new Date(o.payStart).getTime() + PAY_LIMIT - now) / 1000))
export const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

// Tagihan yang lewat batas waktu otomatis dianggap batal.
export function orderStatus(o, now = Date.now()) {
  if (o.cancelled) return 'cancelled'
  if (o.paid === false) return payLeft(o, now) ? 'unpaid' : 'cancelled'
  return o.stage >= 3 ? 'done' : o.stage === 2 ? 'shipped' : 'packed'
}
export const cancelReason = (o) => o.cancelled || 'Waktu pembayaran habis'
export const isActive = (o) => ['unpaid', 'packed', 'shipped'].includes(orderStatus(o))
