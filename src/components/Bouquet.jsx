import { COLORS, FLOWER_BY_ID, WRAP_BY_ID } from '../data/catalog'

// Ilustrasi bouquet vektor yang dibangun dari komponen (jenis bunga, warna, wrapping, filler).
// Dipakai untuk produk siap pakai sekaligus live preview di Bloom Your Own.

function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct < 0 ? c : 255 - c) * pct)))
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

const ring = (n, cx, cy, r, render) =>
  Array.from({ length: n }, (_, i) => render((360 / n) * i, i))

export function FlowerIcon({ typeId, colorId, className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
      <Bloom shape={FLOWER_BY_ID[typeId]?.shape} cx={30} cy={30} r={22} hex={COLORS[colorId]?.hex || '#EBA3B6'} />
    </svg>
  )
}

function Bloom({ shape, cx, cy, r, hex }) {
  const dark = shade(hex, -0.22)
  const deep = shade(hex, -0.38)
  switch (shape) {
    case 'rose':
      return (
        <g>
          <circle cx={cx} cy={cy} r={r} fill={hex} stroke={dark} strokeWidth="1" />
          <circle cx={cx} cy={cy} r={r * 0.7} fill={shade(hex, -0.06)} stroke={dark} strokeWidth="1" />
          <path d={`M${cx - r * 0.45} ${cy} a ${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.45} ${r * 0.45}`} fill="none" stroke={deep} strokeWidth="1.3" />
          <path d={`M${cx - r * 0.18} ${cy - r * 0.05} a ${r * 0.2} ${r * 0.2} 0 1 1 ${r * 0.2} ${r * 0.24}`} fill="none" stroke={deep} strokeWidth="1.2" />
        </g>
      )
    case 'tulip':
      return (
        <g>
          <path
            d={`M${cx - r * 0.75} ${cy - r * 0.55} Q${cx - r * 0.85} ${cy + r * 0.85} ${cx} ${cy + r * 0.9} Q${cx + r * 0.85} ${cy + r * 0.85} ${cx + r * 0.75} ${cy - r * 0.55} L${cx + r * 0.38} ${cy - r * 0.15} L${cx} ${cy - r * 0.75} L${cx - r * 0.38} ${cy - r * 0.15} Z`}
            fill={hex} stroke={dark} strokeWidth="1" strokeLinejoin="round"
          />
          <path d={`M${cx} ${cy - r * 0.7} Q${cx - r * 0.15} ${cy + r * 0.3} ${cx} ${cy + r * 0.85}`} fill="none" stroke={dark} strokeWidth="1" />
        </g>
      )
    case 'lily':
      return (
        <g>
          {ring(6, cx, cy, r, (a, i) => (
            <ellipse key={i} cx={cx} cy={cy - r * 0.5} rx={r * 0.3} ry={r * 0.6} fill={hex} stroke={dark} strokeWidth="1" transform={`rotate(${a + 30} ${cx} ${cy})`} />
          ))}
          {ring(5, cx, cy, r, (a, i) => (
            <circle key={i} cx={cx} cy={cy - r * 0.3} r={r * 0.08} fill="#D9804E" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.12} fill="#C9D98A" />
        </g>
      )
    case 'sunflower':
      return (
        <g>
          {ring(14, cx, cy, r, (a, i) => (
            <ellipse key={i} cx={cx} cy={cy - r * 0.62} rx={r * 0.2} ry={r * 0.42} fill={hex} stroke={dark} strokeWidth="0.8" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.45} fill="#6B4A2E" />
          <circle cx={cx} cy={cy} r={r * 0.3} fill="#56391F" />
        </g>
      )
    case 'daisy':
      return (
        <g>
          {ring(16, cx, cy, r, (a, i) => (
            <ellipse key={i} cx={cx} cy={cy - r * 0.58} rx={r * 0.13} ry={r * 0.42} fill={hex} stroke={dark} strokeWidth="0.8" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.3} fill="#7A5C3A" />
          <circle cx={cx} cy={cy} r={r * 0.16} fill="#A7C26B" />
        </g>
      )
    case 'carnation':
      return (
        <g>
          {ring(10, cx, cy, r, (a, i) => (
            <circle key={i} cx={cx} cy={cy - r * 0.55} r={r * 0.45} fill={hex} stroke={dark} strokeWidth="1" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.6} fill={shade(hex, -0.05)} stroke={dark} strokeWidth="1" strokeDasharray="2 2" />
          <circle cx={cx} cy={cy} r={r * 0.28} fill={shade(hex, -0.12)} />
        </g>
      )
    case 'hydrangea':
      return (
        <g>
          <circle cx={cx} cy={cy} r={r * 1.05} fill={shade(hex, -0.1)} />
          {[[0, 0], ...ring(6, 0, 0, 1, (a) => [Math.cos((a * Math.PI) / 180) * 0.55, Math.sin((a * Math.PI) / 180) * 0.55])].map(([dx, dy], i) => (
            <g key={i}>
              <circle cx={cx + dx * r} cy={cy + dy * r} r={r * 0.36} fill={i % 2 ? hex : shade(hex, 0.18)} stroke={dark} strokeWidth="0.8" />
              <circle cx={cx + dx * r} cy={cy + dy * r} r={r * 0.07} fill={deep} />
            </g>
          ))}
        </g>
      )
    default:
      return <circle cx={cx} cy={cy} r={r} fill={hex} />
  }
}

// Posisi bunga dalam "kubah" bouquet, urut prioritas pengisian.
const SLOTS = [
  [100, 66], [72, 78], [128, 78], [86, 46], [114, 46],
  [100, 94], [52, 100], [148, 100], [62, 52], [138, 52],
]

export default function Bouquet({ blooms = [], wrapId = 'kraft', fillers = [], className = '', title }) {
  const wrap = WRAP_BY_ID[wrapId] || { color: '#E8DCD6', inner: '#F4ECE8' }
  const max = SLOTS.length
  const shown =
    blooms.length <= max ? blooms : Array.from({ length: max }, (_, i) => blooms[Math.floor((i * blooms.length) / max)])
  const placed = shown.map((bl, i) => ({ ...bl, x: SLOTS[i][0], y: SLOTS[i][1] })).sort((a, b) => a.y - b.y)
  const r = shown.length <= 3 ? 24 : shown.length <= 6 ? 20 : 18
  const hasBaby = fillers.includes('babys-breath')
  const hasEuca = fillers.includes('eucalyptus')
  const hasRibbon = fillers.includes('ribbon')
  const ribbon = hasRibbon ? '#C98A9C' : shade(wrap.color, -0.3)

  return (
    <svg viewBox="0 0 200 230" className={className} role="img" aria-label={title || 'Ilustrasi bouquet'}>
      {/* kertas belakang */}
      <path d="M26 92 L100 66 L174 92 L120 214 L80 214 Z" fill={wrap.inner} stroke={shade(wrap.inner, -0.12)} strokeWidth="1" />
      {/* daun */}
      {[[46, 74, -48], [154, 74, 48], [70, 36, -24], [130, 36, 24], [100, 22, 0]].map(([x, y, a], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="22" fill={i % 2 ? '#8FA07F' : '#A8B59A'} transform={`rotate(${a} ${x} ${y})`} />
      ))}
      {hasEuca &&
        [[38, 58], [162, 58], [56, 30], [144, 30], [30, 84], [170, 84]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="6" fill="#9FB0A8" />
            <circle cx={x + (x < 100 ? 7 : -7)} cy={y + 8} r="5" fill="#B4C2BB" />
          </g>
        ))}
      {placed.length === 0 && (
        <g>
          <circle cx="100" cy="64" r="34" fill="none" stroke="#DDA5B5" strokeWidth="1.5" strokeDasharray="5 5" />
          <text x="100" y="69" textAnchor="middle" fontSize="12" fill="#7A6268" fontFamily="DM Sans, sans-serif">Pilih bunga</text>
        </g>
      )}
      {placed.map((p, i) => {
        const t = FLOWER_BY_ID[p.type]
        return <Bloom key={i} shape={t?.shape} cx={p.x} cy={p.y} r={r} hex={COLORS[p.color]?.hex || '#EBA3B6'} />
      })}
      {hasBaby &&
        [[60, 30], [140, 30], [40, 70], [160, 70], [84, 22], [116, 22], [36, 98], [164, 98], [100, 36], [72, 104], [128, 104]].map(([x, y], i) => (
          <g key={i} fill="#FFFFFF" stroke="#D8CCC4" strokeWidth="0.6">
            <circle cx={x} cy={y} r="3" />
            <circle cx={x + 5} cy={y + 3} r="2.4" />
            <circle cx={x - 4} cy={y + 4} r="2.2" />
          </g>
        ))}
      {/* kertas depan */}
      <path d="M36 106 L164 106 L118 216 L82 216 Z" fill={wrap.color} stroke={shade(wrap.color, -0.15)} strokeWidth="1" />
      <path d="M36 106 L100 124 L164 106" fill="none" stroke={shade(wrap.color, -0.12)} strokeWidth="1" />
      <path d="M100 124 L100 214" stroke={shade(wrap.color, -0.08)} strokeWidth="1" />
      {/* pita */}
      <g fill={ribbon}>
        <ellipse cx="88" cy="170" rx="13" ry="7" transform="rotate(-20 88 170)" />
        <ellipse cx="112" cy="170" rx="13" ry="7" transform="rotate(20 112 170)" />
        <path d="M97 174 L88 196 L94 194 L99 176 Z" />
        <path d="M103 174 L112 196 L106 194 L101 176 Z" />
        <circle cx="100" cy="171" r="5" fill={shade(ribbon, -0.15)} />
      </g>
    </svg>
  )
}
