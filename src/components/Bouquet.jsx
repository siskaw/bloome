import { useId } from 'react'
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

export function Bloom({ shape, cx, cy, r, hex }) {
  const dark = shade(hex, -0.22)
  const deep = shade(hex, -0.38)
  switch (shape) {
    case 'rose':
      return (
        <g>
          {ring(6, cx, cy, r, (a, i) => (
            <circle key={i} cx={cx} cy={cy - r * 0.5} r={r * 0.55} fill={i % 2 ? hex : shade(hex, 0.14)} stroke={dark} strokeWidth="0.7" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.62} fill={shade(hex, -0.06)} stroke={dark} strokeWidth="0.7" />
          {[0, 120, 240].map((a, i) => (
            <path key={a} d={`M${cx - r * 0.5} ${cy} Q${cx} ${cy - r * 0.75} ${cx + r * 0.45} ${cy + r * 0.05} Q${cx} ${cy - r * 0.15} ${cx - r * 0.5} ${cy} Z`} fill={shade(hex, 0.1 * i)} stroke={dark} strokeWidth="0.7" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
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

// Satu tangkai: bayangan, kelopak, kilau, dan ayunan dengan irama sendiri.
function Stem({ b, r, i, uid, selected, live, describe }) {
  const size = r * (b.s || 1)
  return (
    <g transform={`translate(${b.x} ${b.y}) rotate(${b.a || 0})`} data-stem={b.id} {...(live && { tabIndex: 0, role: 'button', 'aria-label': describe?.(b), 'aria-pressed': selected, style: { cursor: 'grab', outline: 'none' } })}>
      {live && <circle r={Math.max(size, 15)} fill="transparent" />}
      <g className="bloom-sway" style={{ animationDelay: `${-((i * 0.7) % 4)}s`, animationDuration: `${3.4 + (i % 4) * 0.5}s` }}>
        <ellipse cx={size * 0.12} cy={size * 0.2} rx={size * 0.95} ry={size * 0.92} fill="#2E1720" opacity=".16" />
        <Bloom shape={FLOWER_BY_ID[b.type]?.shape} cx={0} cy={0} r={size} hex={COLORS[b.color]?.hex || '#EBA3B6'} />
        <circle r={size * 0.98} fill={`url(#${uid}hl)`} pointerEvents="none" />
      </g>
      {selected && <circle r={size + 4} fill="none" stroke="#BE1E56" strokeWidth="1.6" strokeDasharray="4 3" className="spin" />}
    </g>
  )
}

export default function Bouquet({ blooms = [], wrapId = 'kraft', fillers = [], className = '', title, handlers, selected, describe, spark, empty = 'Pilih bunga' }) {
  const uid = useId().replace(/[^\w]/g, '')
  const wrap = WRAP_BY_ID[wrapId] || { color: '#E8DCD6', inner: '#F4ECE8' }
  const arranged = blooms.length > 0 && blooms[0].x !== undefined
  const max = SLOTS.length
  const shown =
    arranged || blooms.length <= max ? blooms : Array.from({ length: max }, (_, i) => blooms[Math.floor((i * blooms.length) / max)])
  const placed = arranged ? shown : shown.map((bl, i) => ({ ...bl, x: SLOTS[i][0], y: SLOTS[i][1] })).sort((a, b) => a.y - b.y)
  const r = shown.length > 24 ? 15 : shown.length > 14 ? 18 : shown.length <= 3 ? 27 : shown.length <= 6 ? 24 : 21
  const hasBaby = fillers.includes('babys-breath')
  const hasEuca = fillers.includes('eucalyptus')
  const hasRibbon = fillers.includes('ribbon')
  const ribbon = hasRibbon ? '#C98A9C' : shade(wrap.color, -0.3)

  return (
    <svg viewBox="0 0 200 230" className={className} role={handlers ? 'group' : 'img'} aria-label={title || 'Ilustrasi bouquet'} {...handlers}>
      <defs><radialGradient id={`${uid}hl`} cx=".32" cy=".26" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#2E1720" stopOpacity=".2" /></radialGradient></defs>
      <ellipse cx="100" cy="216" rx="46" ry="7" fill="#5B454B" opacity=".12" />
      <path d="M14 84L60 46L100 60L140 46L186 84L120 212H80Z" fill={shade(wrap.color, 0.35)} stroke={shade(wrap.color, -0.1)} strokeWidth=".8" />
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
          <text x="100" y="69" textAnchor="middle" fontSize="12" fill="#7A6268" fontFamily="DM Sans, sans-serif">{empty}</text>
        </g>
      )}
      <g pointerEvents="none">
      {hasBaby &&
        [[60, 30], [140, 30], [40, 70], [160, 70], [84, 18], [116, 18], [22, 78], [178, 78], [36, 98], [164, 98], [100, 36], [72, 104], [128, 104]].map(([x, y], i) => (
          <g key={i} fill="#FFFFFF" stroke="#D8CCC4" strokeWidth="0.6">
            <circle cx={x} cy={y} r="4" />
            <circle cx={x + 5} cy={y + 3} r="2.4" />
            <circle cx={x - 4} cy={y + 4} r="2.2" />
          </g>
        ))}
      </g>
      {/* tangkai mengikuti posisi bunga */}
      {placed.map((p, i) => <path key={`s${p.id || i}`} d={`M${p.x} ${p.y}Q${(p.x + 100) / 2} ${p.y + 42} 100 160`} fill="none" stroke={i % 2 ? '#5E8C5A' : '#7BA874'} strokeWidth="2.4" strokeLinecap="round" pointerEvents="none" />)}
      {placed.map((p, i) => <Stem key={p.id || i} b={p} r={r} i={i} uid={uid} live={!!handlers} selected={!!p.id && selected === p.id} describe={describe} />)}
      {spark && <g key={spark.key} transform={`translate(${spark.x} ${spark.y})`} pointerEvents="none">{[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a})`}><path className="spark" d="M0-24l2 5l5 2l-5 2l-2 5l-2-5l-5-2l5-2Z" fill="#FFC247" /></g>)}</g>}
      {/* kertas depan */}
      <g pointerEvents="none">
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
      {handlers && <g className="butterfly"><g className="flap" fill="#BFA0EE" stroke="#2E1720" strokeWidth=".6"><path d="M0 0C-12-13-16 2-1 3C-12 6-9 15 0 6Z" /><path d="M0 0C12-13 16 2 1 3C12 6 9 15 0 6Z" /></g></g>}
      </g>
    </svg>
  )
}
