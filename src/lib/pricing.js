import { reconcile, tidy } from './arrange'
import {
  ARRANGING_FEE, CARD_BY_ID, FILLER_BY_ID, FLOWER_BY_ID, COLORS, PRODUCT_BY_ID,
  COURIERS, VOUCHERS, WRAP_BY_ID,
} from '../data/catalog'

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

// Bunga untuk gambar buket, lengkap dengan posisi yang ditata pelanggan.
export const draftBlooms = (draft) => (draft.arranged ? reconcile(draft.flowers, draft.layout) : tidy(reconcile(draft.flowers, draft.layout)))

export const cartItemPrice = (item) =>
  item.kind === 'custom' ? item.custom.price : PRODUCT_BY_ID[item.productId].price

export function checkoutTotals({ cart, orderCard, courier = COURIERS[0], voucherCode }) {
  const subtotal = cart.reduce((s, i) => s + cartItemPrice(i) * i.qty, 0)
  const cardFee = orderCard?.designId ? CARD_BY_ID[orderCard.designId].price : 0
  const sameDay = !!courier.sameDay
  const shipping = cart.length ? courier.fee : 0
  const voucher = voucherCode ? VOUCHERS[voucherCode] : null
  let discount = 0
  if (voucher?.type === 'percent') discount = Math.min(voucher.max, Math.round((subtotal * voucher.value) / 100))
  if (voucher?.type === 'shipping') discount = shipping
  return { subtotal, cardFee, shipping, sameDay, discount, voucher, total: subtotal + cardFee + shipping - discount }
}
