// Data contoh untuk tombol "Coba sebagai". Semua orang dan pesanan di sini fiktif.
import { PRODUCT_BY_ID } from '../data/catalog'
import { DEPT_BY_ID } from '../data/shop'
import { addDays, toISODate } from './format'

export const DEMO = { customer: 'alya@demo.bloome.test', owner: 'pemilik@demo.bloome.test' }
const SECOND = 'nadia@demo.bloome.test'

const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()
const address = (recipient, phone, text) => ({ id: `demo-${recipient}`, recipient, phone, address: text, note: '' })
const ALYA = address('Alya (contoh)', '081200000001', 'Jl. Contoh No. 1, Jakarta Selatan')
const NADIA = address('Nadia (contoh)', '081200000002', 'Jl. Contoh No. 2, Bandung')

function order(n, addr, products, stage, hours, extra = {}) {
  const items = products.map(([id, qty]) => {
    const p = PRODUCT_BY_ID[id]
    return { key: `demo-${n}-${id}`, kind: 'product', productId: id, qty, unitPrice: p.price, view: { id, name: p.name, sub: DEPT_BY_ID[p.dept].title, link: `/product/${id}` } }
  })
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
  return {
    id: `DEMO-000${n}`, createdAt: ago(hours), stage, stageTimes: Array.from({ length: stage + 1 }, (_, i) => ago(hours - i * 0.5)),
    items, subtotal, cardFee: 0, shipping: 15000, discount: 0, voucher: '', total: subtotal + 15000,
    address: addr, deliveryDate: toISODate(addDays(new Date(), 1)), slot: '12.00–15.00',
    payment: 'va', provider: 'BCA', paid: true, courier: 'Kurir BLOOMÉ', payStart: ago(hours), ...extra,
  }
}

export function demoAccounts() {
  const ship = { courier: 'Kurir BLOOMÉ', resi: 'BLM000000004' }
  const alya = [
    order(1, ALYA, [['lilin-peony', 1]], 0, 0, { paid: false }),
    order(2, ALYA, [['tulip-garden', 1], ['card-set', 1]], 0, 2, { message: 'Tolong kirim tepat waktu ya' }),
    order(4, ALYA, [['vas-luna', 1]], 2, 5, ship),
    order(6, ALYA, [['blush-whisper', 1]], 3, 30, { ...ship, rating: 5 }),
  ]
  const nadia = [
    order(3, NADIA, [['forever-red', 1]], 1, 3, { payment: 'ewallet', provider: 'DANA' }),
    order(5, NADIA, [['hampers-sunday', 1]], 1, 4, { cancelRequest: 'Ingin mengubah pesanan' }),
    order(7, NADIA, [['kit-first-bloom', 2]], 3, 28, { payment: 'cod', provider: undefined, ...ship }),
  ]
  const next = addDays(new Date(), 6)
  return {
    [DEMO.customer]: {
      name: 'Alya', demo: true, role: 'customer',
      data: {
        orders: alya, addresses: [ALYA], wishlist: ['dome-rose', 'lavender-letter'],
        cart: [{ key: 'demo-c1', kind: 'product', productId: 'mug-daisy', qty: 1 }, { key: 'demo-c2', kind: 'product', productId: 'dried-mix', qty: 2 }],
        moments: [{ id: 'demo-m', title: 'Ulang tahun Mama', occasion: 'birthday', date: toISODate(next), remindDays: 7, yearly: true }],
      },
    },
    [SECOND]: { name: 'Nadia', demo: true, role: 'customer', data: { orders: nadia } },
    [DEMO.owner]: { name: 'Pemilik', demo: true, role: 'owner' },
  }
}
