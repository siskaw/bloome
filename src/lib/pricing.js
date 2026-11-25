import {
  ARRANGING_FEE, CARD_BY_ID, FILLER_BY_ID, FLOWER_BY_ID, COLORS, PRODUCT_BY_ID,
  SHIPPING, VOUCHERS, WRAP_BY_ID,
} from '../data/catalog'
import { todayISO } from './format'

// Business rule BYO-3: harga = komponen bunga + wrapping + komponen lain yang digunakan.
export function customBreakdown(draft) {
  const lines = []
  for (const f of draft.flowers) {
    const type = FLOWER_BY_ID[f.typeId]
    lines.push({
      label: `${type.name} ${COLORS[f.colorId].name.toLowerCase()}`,
      detail: `${f.qty} tangkai × ${type.price.toLocaleString('id-ID')}`,
      amount: type.price * f.qty,
    })
  }
  const wrap = WRAP_BY_ID[draft.wrappingId]
  if (wrap) lines.push({ label: `Wrapping ${wrap.name}`, amount: wrap.price })
  for (const id of draft.fillers) {
    const f = FILLER_BY_ID[id]
    lines.push({ label: f.name, amount: f.price })
  }
  if (draft.card?.designId) {
    const c = CARD_BY_ID[draft.card.designId]
    lines.push({ label: `Kartu ucapan ${c.name}`, amount: c.price })
  }
  if (draft.flowers.length) lines.push({ label: 'Biaya merangkai', amount: ARRANGING_FEE })
  const total = lines.reduce((s, l) => s + l.amount, 0)
  return { lines, total }
}

export const totalStems = (draft) => draft.flowers.reduce((s, f) => s + f.qty, 0)

// Ubah pilihan BYO menjadi daftar bunga untuk ilustrasi, campuran merata.
export function draftBlooms(draft) {
  const queues = draft.flowers.map((f) => ({ ...f, left: f.qty }))
  const out = []
  let any = true
  while (any) {
    any = false
    for (const q of queues) {
      if (q.left > 0) {
        out.push({ type: q.typeId, color: q.colorId })
        q.left--
        any = true
      }
    }
  }
  return out
}

export const cartItemPrice = (item) =>
  item.kind === 'custom' ? item.custom.price : PRODUCT_BY_ID[item.productId].price

export function checkoutTotals({ cart, orderCard, deliveryDate, voucherCode }) {
  const subtotal = cart.reduce((s, i) => s + cartItemPrice(i) * i.qty, 0)
  const cardFee = orderCard?.designId ? CARD_BY_ID[orderCard.designId].price : 0
  const sameDay = deliveryDate === todayISO()
  const shipping = cart.length ? (sameDay ? SHIPPING.sameDay : SHIPPING.regular) : 0
  const voucher = voucherCode ? VOUCHERS[voucherCode] : null
  let discount = 0
  if (voucher?.type === 'percent') discount = Math.min(voucher.max, Math.round((subtotal * voucher.value) / 100))
  if (voucher?.type === 'shipping') discount = shipping
  return { subtotal, cardFee, shipping, sameDay, discount, voucher, total: subtotal + cardFee + shipping - discount }
}
