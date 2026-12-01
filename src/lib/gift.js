// Kartu untuk penerima. Isi surat dan susunan buket dititipkan di dalam link (tanpa server).
import { CARD_DESIGNS, COLORS, FLOWER_BY_ID, FLOWER_TYPES, FILLERS, PRODUCT_BY_ID, WRAPPINGS } from '../data/catalog'
import { clamp, tidy } from './arrange'

const COLOR_IDS = Object.keys(COLORS)
const b36 = (n, w = 2) => Math.max(0, Math.round(n)).toString(36).padStart(w, '0')
const num = (s) => parseInt(s, 36)
const limit = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

const toB64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))

// Satu tangkai = 8 huruf: jenis, warna, x(2), y(2), ukuran, putaran.
const packStem = (b) => b36(FLOWER_TYPES.findIndex((t) => t.id === b.type), 1) + b36(COLOR_IDS.indexOf(b.color), 1) + b36(b.x) + b36(b.y) + b36(limit(((b.s || 1) - 0.55) / 0.15, 0, 6), 1) + b36((((b.a || 0) % 360) + 360) % 360 / 20, 1)
function readStem(s, i) {
  const t = FLOWER_TYPES[num(s[0])]
  const color = COLOR_IDS[num(s[1])]
  if (!t || !t.colors.includes(color)) return null
  return { id: `g${i}`, type: t.id, color, ...clamp(limit(num(s.slice(2, 4)) || 100, 0, 200), limit(num(s.slice(4, 6)) || 68, 0, 200)), s: 0.55 + limit(num(s[6]) || 0, 0, 6) * 0.15, a: limit(num(s[7]) || 0, 0, 18) * 20 }
}

const placed = (blooms) => (blooms?.length ? (blooms[0].x === undefined ? tidy(blooms.map((b, i) => ({ ...b, id: `t${i}` }))) : blooms).slice(0, 40) : [])

export function giftLink(card, item) {
  const p = item && PRODUCT_BY_ID[item.productId]
  const src = item?.custom || p || {}
  const wrap = src.wrappingId || src.wrap
  const data = [card.designId, card.to || '', card.message || '', card.from || '', WRAPPINGS.findIndex((w) => w.id === wrap), (src.fillers || []).map((f) => FILLERS.findIndex((x) => x.id === f)).join(''), placed(src.blooms).map(packStem).join('')]
  return `${location.origin}${location.pathname}#/card/${toB64(JSON.stringify(data))}`
}

export function readGift(code) {
  try {
    if (!code || code.length > 4000) return null
    const d = JSON.parse(fromB64(code))
    if (!Array.isArray(d) || d.length !== 7 || typeof d[2] !== 'string' || typeof d[6] !== 'string') return null
    const text = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '')
    const blooms = (d[6].slice(0, 320).match(/.{8}/g) || []).map(readStem).filter(Boolean)
    return {
      card: { designId: CARD_DESIGNS.some((c) => c.id === d[0]) ? d[0] : 'ivory', to: text(d[1], 40), message: text(d[2], 200), from: text(d[3], 40) },
      wrapId: WRAPPINGS[d[4]]?.id || 'kraft',
      fillers: [...text(d[5], 3)].map((i) => FILLERS[i]?.id).filter(Boolean),
      blooms,
    }
  } catch {
    return null
  }
}

// Kartu yang ikut dalam pesanan: kartu pesanan, dan kartu tiap custom bouquet.
export function giftsOf(order) {
  const withFlowers = order.items.find((i) => i.custom || PRODUCT_BY_ID[i.productId]?.blooms)
  return [
    order.card && { key: 'order', card: order.card, item: withFlowers },
    ...order.items.map((i) => i.custom?.card && { key: i.key, card: i.custom.card, item: i }),
  ].filter(Boolean)
}

const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1)
export const kindsOf = (blooms) => [...new Set(blooms.map((b) => b.type))].filter((t) => FLOWER_BY_ID[t])

// "Mawar untuk cinta dan kekaguman, dan lily untuk ketulusan…", dipotong agar muat di kartu.
export function meaningText(types) {
  const parts = types.map((t) => `${FLOWER_BY_ID[t].name.toLowerCase()} untuk ${lower(FLOWER_BY_ID[t].meaning)}`)
  let out = ''
  for (let n = parts.length; n > 0; n--) {
    const p = parts.slice(0, n)
    out = `Kupilihkan ${p.length > 1 ? `${p.slice(0, -1).join(', ')}, dan ${p.at(-1)}` : p[0] || ''}.`
    if (out.length <= 200) break
  }
  return out
}
