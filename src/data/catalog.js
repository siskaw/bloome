// Semua data di file ini adalah data dummy untuk kebutuhan prototype.

import { GOODS } from './shop'
import { PHOTOS } from './photos'

export const COLORS = {
  red: { name: 'Merah', hex: '#C8485C' },
  pink: { name: 'Pink', hex: '#EBA3B6' },
  white: { name: 'Putih', hex: '#FBF6EF' },
  peach: { name: 'Peach', hex: '#F4BFA0' },
  yellow: { name: 'Kuning', hex: '#F2CF5B' },
  orange: { name: 'Oranye', hex: '#EE9A5D' },
  purple: { name: 'Ungu', hex: '#B79AD0' },
  blue: { name: 'Biru', hex: '#9DB8DE' },
}

export const FLOWER_TYPES = [
  { id: 'rose', name: 'Mawar', price: 18000, shape: 'rose', meaning: 'Cinta dan kekaguman', colors: ['red', 'pink', 'white', 'peach'] },
  { id: 'tulip', name: 'Tulip', price: 28000, shape: 'tulip', meaning: 'Kebahagiaan yang tulus', colors: ['pink', 'white', 'yellow', 'purple'] },
  { id: 'lily', name: 'Lily', price: 24000, shape: 'lily', meaning: 'Ketulusan dan kemurnian', colors: ['white', 'pink'] },
  { id: 'sunflower', name: 'Bunga Matahari', price: 20000, shape: 'sunflower', meaning: 'Semangat dan optimisme', colors: ['yellow'] },
  { id: 'gerbera', name: 'Gerbera', price: 12000, shape: 'daisy', meaning: 'Keceriaan', colors: ['pink', 'orange', 'yellow', 'white'] },
  { id: 'carnation', name: 'Anyelir', price: 10000, shape: 'carnation', meaning: 'Rasa terima kasih', colors: ['pink', 'red', 'white', 'peach'] },
  { id: 'hydrangea', name: 'Hydrangea', price: 38000, shape: 'hydrangea', meaning: 'Rasa syukur mendalam', colors: ['blue', 'purple', 'white'] },
]

export const WRAPPINGS = [
  { id: 'kraft', name: 'Kraft Classic', desc: 'Kertas cokelat natural yang hangat', price: 15000, color: '#C9A27E', inner: '#E6CCAE' },
  { id: 'korean-blush', name: 'Korean Paper Blush', desc: 'Bernuansa pink lembut', price: 25000, color: '#F0C3CF', inner: '#F8E7EB' },
  { id: 'sage-linen', name: 'Sage Linen', desc: 'Kain linen hijau sage, kesan natural', price: 30000, color: '#A8B59A', inner: '#D3DBC9' },
  { id: 'ivory-satin', name: 'Ivory Satin', desc: 'Satin gading dengan kilau halus', price: 35000, color: '#EFE2CF', inner: '#FFF8F2' },
  { id: 'mauve-velvet', name: 'Mauve Velvet', desc: 'Beludru mauve tua untuk momen istimewa', price: 40000, color: '#8A6670', inner: '#B79AA2' },
]

export const FILLERS = [
  { id: 'babys-breath', name: "Baby's breath", price: 15000 },
  { id: 'eucalyptus', name: 'Daun eucalyptus', price: 12000 },
  { id: 'ribbon', name: 'Pita satin premium', price: 8000 },
]

export const CARD_DESIGNS = [
  { id: 'ivory', name: 'Minimal Ivory', bg: '#FFF8F2', ink: '#5B454B', accent: '#DDA5B5', price: 5000 },
  { id: 'blush', name: 'Floral Blush', bg: '#F8E7EB', ink: '#5B454B', accent: '#C98A9C', price: 5000 },
  { id: 'sage', name: 'Sage Leaf', bg: '#E6EBDF', ink: '#3F4A36', accent: '#8C9A7E', price: 5000 },
  { id: 'mauve', name: 'Mauve Night', bg: '#5B454B', ink: '#FFF8F2', accent: '#DDA5B5', price: 7000 },
]

export const ARRANGING_FEE = 10000

export const CATEGORIES = [
  { id: 'birthday', name: 'Birthday', label: 'Ulang tahun', icon: 'cake' },
  { id: 'graduation', name: 'Graduation', label: 'Wisuda', icon: 'graduation' },
  { id: 'anniversary', name: 'Anniversary', label: 'Anniversary', icon: 'heart' },
  { id: 'just-because', name: 'Just Because', label: 'Tanpa alasan', icon: 'sparkles' },
]

const b = (spec) =>
  spec.flatMap(([type, color, n]) => Array.from({ length: n }, () => ({ type, color })))

const BOUQUETS = [
  {
    id: 'blush-whisper', name: 'Blush Whisper', price: 185000, category: 'birthday', bestSeller: true,
    wrap: 'korean-blush', fillers: ['babys-breath'], size: 'M', stems: 10, rating: 4.9, reviews: 214,
    blooms: b([['rose', 'pink', 6], ['carnation', 'white', 3]]),
    description: 'Rangkaian mawar pink dan anyelir putih dengan baby\'s breath. Lembut, manis, dan cocok untuk kejutan ulang tahun.',
  },
  {
    id: 'sunny-graduate', name: 'Sunny Graduate', price: 165000, category: 'graduation', bestSeller: true,
    wrap: 'kraft', fillers: ['eucalyptus'], size: 'M', stems: 7, rating: 4.8, reviews: 156,
    blooms: b([['sunflower', 'yellow', 3], ['gerbera', 'yellow', 3]]),
    description: 'Bunga matahari dan gerbera kuning untuk merayakan kelulusan dengan penuh semangat.',
  },
  {
    id: 'forever-red', name: 'Forever Red', price: 320000, category: 'anniversary', bestSeller: true,
    wrap: 'mauve-velvet', fillers: ['ribbon'], size: 'L', stems: 12, rating: 4.9, reviews: 98,
    blooms: b([['rose', 'red', 10]]),
    description: 'Dua belas mawar merah klasik dalam balutan beludru mauve. Pernyataan cinta yang tidak lekang waktu.',
  },
  {
    id: 'little-joy', name: 'Little Joy', price: 95000, category: 'just-because',
    wrap: 'kraft', fillers: [], size: 'S', stems: 5, rating: 4.7, reviews: 87,
    blooms: b([['gerbera', 'pink', 2], ['gerbera', 'orange', 2], ['gerbera', 'yellow', 1]]),
    description: 'Bouquet mungil penuh warna untuk menceriakan hari seseorang, tanpa perlu alasan.',
  },
  {
    id: 'tulip-garden', name: 'Tulip Garden', price: 275000, category: 'birthday', bestSeller: true,
    wrap: 'ivory-satin', fillers: [], size: 'L', stems: 9, rating: 4.8, reviews: 121,
    blooms: b([['tulip', 'pink', 3], ['tulip', 'white', 3], ['tulip', 'purple', 3]]),
    description: 'Tulip tiga warna dalam satin gading. Elegan, segar, dan selalu jadi favorit.',
  },
  {
    id: 'pure-lily', name: 'Pure Lily', price: 210000, category: 'just-because',
    wrap: 'sage-linen', fillers: ['eucalyptus'], size: 'M', stems: 6, rating: 4.6, reviews: 64,
    blooms: b([['lily', 'white', 5]]),
    description: 'Lily putih dengan eucalyptus dalam linen sage. Tenang dan menenangkan.',
  },
  {
    id: 'cotton-candy', name: 'Cotton Candy', price: 135000, category: 'birthday',
    wrap: 'korean-blush', fillers: ['babys-breath'], size: 'S', stems: 8, rating: 4.7, reviews: 143,
    blooms: b([['carnation', 'pink', 4], ['rose', 'peach', 3]]),
    description: 'Anyelir pink dan mawar peach yang manis seperti gulali.',
  },
  {
    id: 'proud-moment', name: 'Proud Moment', price: 225000, category: 'graduation',
    wrap: 'sage-linen', fillers: ['babys-breath'], size: 'M', stems: 8, rating: 4.8, reviews: 76,
    blooms: b([['sunflower', 'yellow', 3], ['rose', 'white', 4]]),
    description: 'Perpaduan bunga matahari dan mawar putih untuk merayakan pencapaian besar.',
  },
  {
    id: 'peach-serenade', name: 'Peach Serenade', price: 145000, category: 'anniversary',
    wrap: 'ivory-satin', fillers: ['ribbon'], size: 'S', stems: 7, rating: 4.6, reviews: 52,
    blooms: b([['rose', 'peach', 4], ['carnation', 'peach', 3]]),
    description: 'Nuansa peach hangat untuk anniversary yang hangat dan tenang.',
  },
  {
    id: 'blue-dream', name: 'Blue Hydrangea Dream', price: 345000, category: 'anniversary',
    wrap: 'ivory-satin', fillers: ['eucalyptus'], size: 'L', stems: 9, rating: 4.9, reviews: 45,
    blooms: b([['hydrangea', 'blue', 3], ['rose', 'white', 5]]),
    description: 'Hydrangea biru yang rimbun dipadukan mawar putih. Mewah namun tetap kalem.',
  },
  {
    id: 'mini-thank-you', name: 'Mini Thank You', price: 75000, category: 'just-because',
    wrap: 'kraft', fillers: [], size: 'S', stems: 4, rating: 4.5, reviews: 190,
    blooms: b([['carnation', 'white', 2], ['carnation', 'pink', 2]]),
    description: 'Ucapan terima kasih kecil yang bermakna, pas untuk rekan kerja atau guru.',
  },
  {
    id: 'golden-hour', name: 'Golden Hour', price: 150000, category: 'graduation',
    wrap: 'kraft', fillers: ['ribbon'], size: 'M', stems: 7, rating: 4.7, reviews: 68,
    blooms: b([['sunflower', 'yellow', 2], ['gerbera', 'orange', 4]]),
    description: 'Warna kuning-oranye seperti senja, penuh energi positif.',
  },
  {
    id: 'lavender-letter', name: 'Lavender Letter', price: 295000, category: 'birthday',
    wrap: 'mauve-velvet', fillers: ['babys-breath'], size: 'L', stems: 9, rating: 4.8, reviews: 39,
    blooms: b([['tulip', 'purple', 5], ['hydrangea', 'purple', 2]]),
    description: 'Tulip dan hydrangea ungu, seperti surat cinta dalam bentuk bunga.',
  },
  {
    id: 'grand-celebration', name: 'Grand Celebration', price: 450000, category: 'graduation',
    wrap: 'ivory-satin', fillers: ['babys-breath', 'eucalyptus'], size: 'XL', stems: 20, rating: 5.0, reviews: 27,
    blooms: b([['rose', 'pink', 3], ['lily', 'white', 2], ['hydrangea', 'white', 2], ['rose', 'peach', 3]]),
    description: 'Bouquet besar untuk perayaan istimewa: mawar, lily, dan hydrangea dalam satu rangkaian.',
  },
]

const FOR = { birthday: ['mom', 'friend', 'partner'], graduation: ['friend'], anniversary: ['partner'], 'just-because': ['friend', 'work', 'teacher', 'mom'] }
export const PRODUCTS = [...BOUQUETS.map((p) => ({ ...p, dept: 'flowers', sub: p.category, recipients: FOR[p.category] })), ...GOODS]
export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]))
export const FLOWER_BY_ID = Object.fromEntries(FLOWER_TYPES.map((f) => [f.id, f]))
export const WRAP_BY_ID = Object.fromEntries(WRAPPINGS.map((w) => [w.id, w]))
export const FILLER_BY_ID = Object.fromEntries(FILLERS.map((f) => [f.id, f]))
export const CARD_BY_ID = Object.fromEntries(CARD_DESIGNS.map((c) => [c.id, c]))
export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

export const productFlowers = (p) => [...new Set((p.blooms || []).map((x) => x.type))]
export const productColors = (p) => p.colors || [...new Set(p.blooms.map((x) => x.color))]

export const ORDER_STAGES = [
  { id: 'placed', name: 'Order Placed', desc: 'Pesanan diterima toko' },
  { id: 'preparing', name: 'Preparing', desc: 'Pesanan sedang disiapkan' },
  { id: 'ready', name: 'Ready to Ship', desc: 'Pesanan siap diantar kurir' },
  { id: 'delivered', name: 'Delivered', desc: 'Pesanan sudah sampai di penerima' },
]

export const TIME_SLOTS = ['09.00–12.00', '12.00–15.00', '15.00–18.00', '18.00–21.00']

export const PAYMENT_METHODS = [
  { id: 'va', name: 'Virtual Account', desc: 'Transfer bank (simulasi)' },
  { id: 'ewallet', name: 'E-Wallet', desc: 'Dompet digital (simulasi)' },
  { id: 'cod', name: 'Bayar di Tempat', desc: 'Bayar saat bunga diterima (simulasi)' },
]

export const PROVIDERS = {
  va: ['BCA', 'Mandiri', 'BNI', 'BRI', 'BSI', 'Permata', 'CIMB Niaga'],
  ewallet: ['GoPay', 'OVO', 'DANA', 'ShopeePay', 'LinkAja'],
}

export const VOUCHERS = {
  BLOOMFIRST: { code: 'BLOOMFIRST', label: 'Diskon 10% (maks. Rp30.000)', type: 'percent', value: 10, max: 30000 },
  ONGKIRFREE: { code: 'ONGKIRFREE', label: 'Gratis ongkir', type: 'shipping' },
}

// Tarif dummy. Pelanggan memilih kurir saat checkout; pemilik mengirim sesuai pilihan itu.
export const COURIERS = [
  { id: 'bloome', name: 'Kurir BLOOMÉ', fee: 15000, desc: 'Kurir toko, khusus bunga' },
  { id: 'sicepat', name: 'SiCepat', fee: 16000, desc: 'Reguler, mulai besok' },
  { id: 'jne', name: 'JNE', fee: 18000, desc: 'Reguler, mulai besok' },
  { id: 'grab', name: 'GrabExpress', fee: 28000, desc: 'Sampai hari ini', sameDay: true },
  { id: 'gosend', name: 'GoSend', fee: 30000, desc: 'Sampai hari ini', sameDay: true },
]
export const COURIER_BY_ID = Object.fromEntries(COURIERS.map((c) => [c.id, c]))

export const OCCASIONS = [
  { id: 'birthday', name: 'Ulang tahun', category: 'birthday' },
  { id: 'anniversary', name: 'Anniversary', category: 'anniversary' },
  { id: 'graduation', name: 'Wisuda', category: 'graduation' },
  { id: 'mothers-day', name: 'Hari Ibu', category: 'just-because' },
  { id: 'other', name: 'Lainnya', category: 'just-because' },
]

export const NOTE_TEMPLATES = [
  'Selamat ulang tahun! Semoga harimu seindah bunga ini.',
  'Selamat atas kelulusanmu, aku bangga banget sama kamu!',
  'Happy anniversary. Terima kasih sudah selalu ada.',
  'Terima kasih untuk semuanya. Kamu berarti banyak.',
  'Just because. Semoga bunga ini bikin kamu senyum hari ini.',
]

// ---- Perubahan dari pemilik toko ----
const ORIGINAL = { ...PHOTOS }
export const originalPhoto = (id) => ORIGINAL[id]
const BASE = PRODUCTS.map((p) => ({ ...p }))
export const DEFAULT_VOUCHERS = Object.values(VOUCHERS).map((v) => ({ ...v, active: true }))
export const DEFAULT_STOCK = 20
export const stockOf = (p) => p.stock ?? DEFAULT_STOCK
export const onSale = () => PRODUCTS.filter((p) => !p.hidden)

// Terapkan harga, stok, produk baru, dan voucher ke katalog yang dibaca semua layar.
const STEMS = {}
export const DEFAULT_STEMS = 60
export const stemsLeft = (type, color) => STEMS[`${type}-${color}`] ?? DEFAULT_STEMS
export const STEM_LIST = FLOWER_TYPES.flatMap((t) => t.colors.map((c) => ({ key: `${t.id}-${c}`, type: t.id, color: c, name: `${t.name} ${COLORS[c].name.toLowerCase()}` })))

// Custom bouquet memakai stok tangkai; kembalikan yang kurang, kalau ada.
export function stemShortage(items) {
  const need = {}
  for (const i of items) for (const f of i.custom?.flowers || []) need[`${f.typeId}-${f.colorId}`] = (need[`${f.typeId}-${f.colorId}`] || 0) + f.qty * i.qty
  return STEM_LIST.find((s) => need[s.key] > stemsLeft(s.type, s.color))
}

export function applyShop({ catalog, added, vouchers, stems = {} }) {
  for (const k of Object.keys(STEMS)) delete STEMS[k]
  Object.assign(STEMS, stems)
  PRODUCTS.length = 0
  for (const k of Object.keys(PRODUCT_BY_ID)) delete PRODUCT_BY_ID[k]
  for (const p of [...added, ...BASE]) {
    const next = { ...p, ...catalog[p.id] }
    PRODUCTS.push(next)
    PRODUCT_BY_ID[p.id] = next
    PHOTOS[p.id] = next.photo || p.photo || ORIGINAL[p.id]
  }
  for (const k of Object.keys(VOUCHERS)) delete VOUCHERS[k]
  for (const v of vouchers) if (v.active) VOUCHERS[v.code] = v
}
