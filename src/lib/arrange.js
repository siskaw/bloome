// Susunan buket: setiap tangkai punya posisi sendiri pada bidang 200×230.
// Urutan dalam daftar = urutan lapisan (yang terakhir paling depan).
export const MAX_STEMS = 40
const C = { x: 100, y: 68, rx: 76, ry: 54 }

export const keyOf = (b) => `${b.type}-${b.color}`
let n = 0
export const newId = () => `${Date.now().toString(36)}${(n++).toString(36)}`

export function clamp(x, y) {
  const dx = (x - C.x) / C.rx
  const dy = (y - C.y) / C.ry
  const d = Math.hypot(dx, dy)
  const k = d > 1 ? 1 / d : 1
  return { x: Math.round(C.x + dx * k * C.rx), y: Math.round(C.y + dy * k * C.ry) }
}

const spiral = (i) => {
  const a = i * 2.39996 - Math.PI / 2
  const d = Math.min(1, Math.sqrt(i) * 0.24)
  return clamp(C.x + Math.cos(a) * d * C.rx, C.y + Math.sin(a) * d * C.ry)
}
const make = (type, color, p) => ({ id: newId(), type, color, ...p, s: 1, a: 0 })

// Samakan susunan dengan jumlah bunga tanpa mengubah yang sudah ditata.
export function reconcile(flowers, layout = []) {
  const want = {}
  for (const f of flowers) want[`${f.typeId}-${f.colorId}`] = f.qty
  const out = layout.filter((b) => { const k = keyOf(b); return want[k] > 0 && want[k]-- })
  const add = flowers.map((f) => ({ ...f, left: want[`${f.typeId}-${f.colorId}`] || 0 }))
  let i = 0
  while (add.some((f) => f.left > 0)) {
    for (const f of add) {
      if (f.left-- <= 0) continue
      // Cari titik spiral yang paling lega.
      let best = spiral(i)
      let far = -1
      for (let k = 0; k < 26; k++) {
        const p = spiral(k)
        const d = out.length ? Math.min(...out.map((b) => Math.hypot(b.x - p.x, b.y - p.y))) : 99 - k
        const score = d - k * 0.5
        if (score > far) { far = score; best = p }
      }
      out.push(make(f.typeId, f.colorId, best))
      i++
    }
  }
  return out
}

export function flowersFrom(layout, previous = []) {
  const count = {}
  for (const b of layout) count[keyOf(b)] = (count[keyOf(b)] || 0) + 1
  const order = [...new Set([...previous.map((f) => `${f.typeId}-${f.colorId}`), ...layout.map(keyOf)])]
  return order.filter((k) => count[k]).map((k) => { const [typeId, colorId] = k.split('-'); return { typeId, colorId, qty: count[k] } })
}

// Susunan rapi: baris simetris, bunga utama di tengah dan jenis lain mengapit di kiri-kanan.
export function tidy(l) {
  const n = l.length
  if (!n) return []
  const rows = n <= 3 ? 1 : n <= 8 ? 2 : n <= 15 ? 3 : Math.min(6, Math.ceil(n / 6))
  const base = Math.floor(n / rows)
  const units = [] // satu bunga di tengah, atau sepasang kiri-kanan
  for (let r = 0; r < rows; r++) {
    const c = base + (r >= rows - (n % rows) ? 1 : 0) // baris bawah lebih lebar
    const gap = c > 1 ? Math.min(36, 136 / (c - 1)) : 0
    const y = rows === 1 ? 72 : rows === 2 ? [50, 84][r] : 32 + (58 * r) / (rows - 1)
    for (let k = 0; k < Math.ceil(c / 2); k++) {
      const off = ((c - 1) / 2 - k) * gap
      const L = clamp(100 - off, y + off * 0.1)
      units.push(off ? [L, { x: 200 - L.x, y: L.y }] : [L])
    }
  }
  units.sort((u, v) => Math.hypot(u[0].x - 100, u[0].y - 70) - Math.hypot(v[0].x - 100, v[0].y - 70))
  const piles = [...new Set(l.map(keyOf))].map((k) => l.filter((b) => keyOf(b) === k))
  const out = []
  // Bunga tengah diisi dulu dari jenis berjumlah ganjil, supaya sisanya berpasangan.
  for (const u of units.filter((x) => x.length === 1)) {
    const pile = piles.find((p) => p.length % 2) || piles.find((p) => p.length)
    out.push({ ...pile.shift(), ...u[0] })
  }
  for (const u of units.filter((x) => x.length === 2)) {
    const pile = piles.find((p) => p.length > 1)
    for (const spot of u) out.push({ ...(pile || piles.find((p) => p.length)).shift(), ...spot })
  }
  return out.sort((p, q) => p.y - q.y)
}

export const addStem = (layout, type, color, x, y) => [...layout, make(type, color, clamp(x, y))]

// Taruh di area tertentu, agak menyebar supaya tidak menumpuk.
export function addToZone(layout, type, color, zone) {
  const cx = { left: 52, center: 100, right: 148 }[zone]
  const k = layout.filter((b) => Math.abs(b.x - cx) < 24).length
  const [dx, dy] = [[0, 0], [-9, -20], [10, 18], [10, -22], [-10, 20], [0, -36], [0, 32]][k % 7]
  return addStem(layout, type, color, cx + dx, 70 + dy)
}

export const TEMPLATES = {
  round: ['Rapi', tidy],
  mirror: ['Kiri-kanan', (l) => {
    // Jenis terbanyak di tengah, sisanya berpasangan di kiri dan kanan.
    const groups = Object.values(Object.groupBy ? Object.groupBy(l, keyOf) : l.reduce((m, b) => ({ ...m, [keyOf(b)]: [...(m[keyOf(b)] || []), b] }), {})).sort((a, b) => a.length - b.length)
    const [mid = [], ...rest] = groups
    const side = rest.flat()
    if (side.length % 2) mid.push(side.pop()) // ganjil: satu pindah ke tengah
    const centre = mid.map((b, i) => ({ ...b, ...clamp(100 + [0, -1, 1][i % 3] * 18 * (mid.length > 1 ? 1 : 0), 74 - (Math.floor(i / 3) % 4) * 20 + (i % 3 ? 6 : -8)) }))
    return [...side.map((b, i) => { const r = Math.floor(i / 2); const s = i % 2 ? 1 : -1; return { ...b, ...clamp(100 + s * (44 + (r % 2) * 24), 86 - (r % 4) * 18) } }), ...centre]
  }],
  cascade: ['Menjuntai', (l) => l.map((b, i) => { const t = l.length > 1 ? i / (l.length - 1) : 0.5; return { ...b, ...clamp(44 + 112 * t, 34 + 62 * t + (i % 3 - 1) * 16) } })],
}

export const placeName = (b) => `${b.y < 52 ? 'atas' : b.y > 88 ? 'bawah' : ''} ${b.x < 76 ? 'kiri' : b.x > 124 ? 'kanan' : 'tengah'}`.trim()
