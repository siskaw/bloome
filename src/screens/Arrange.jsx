import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { BringToFront, Check, RotateCw, SendToBack, Trash2, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button } from '../components/ui'
import Bouquet from '../components/Bouquet'
import { FlowerPhoto } from '../components/ItemArt'
import { CloseByo, StepBar, TotalFooter } from './BloomYourOwn'
import { useStore } from '../store'
import { COLORS, FLOWER_BY_ID, FLOWER_TYPES, stemsLeft } from '../data/catalog'
import { addStem, addToZone, clamp, MAX_STEMS, placeName, TEMPLATES } from '../lib/arrange'
import { draftBlooms } from '../lib/pricing'
import { rupiah } from '../lib/format'

export default function ByoArrange() {
  const navigate = useNavigate()
  const draft = useStore((s) => s.draft)
  const { setLayout, showToast } = useStore.getState()
  const [first] = useState(() => draftBlooms(draft))
  const [live, setLive] = useState(null) // susunan sementara selama digeser
  const [sel, setSel] = useState(null)
  const [brush, setBrush] = useState(() => ({ type: draft.flowers[0]?.typeId || 'rose', color: draft.flowers[0]?.colorId || 'red' }))
  const [undo, setUndo] = useState([])
  const [spark, setSpark] = useState(null)
  const [tpl, setTpl] = useState('')
  const drag = useRef(null)
  const saved = draft.layout?.length || !draft.flowers.length ? draft.layout || [] : first
  const layout = live || saved
  const picked = layout.find((b) => b.id === sel)

  if (!draft.wrappingId) return <Navigate to="/byo/wrapping" replace />

  const commit = (next, name = '') => {
    setTpl(name)
    setUndo((u) => [...u.slice(-19), saved])
    setLayout(next)
  }
  const back = () => {
    if (!undo.length) return
    setTpl('')
    setLayout(undo.at(-1))
    setUndo(undo.slice(0, -1))
    setSel(null)
  }
  const used = saved.filter((b) => b.type === brush.type && b.color === brush.color).length
  const left = stemsLeft(brush.type, brush.color) - used
  const full = () => {
    if (left <= 0) { showToast(`Stok ${FLOWER_BY_ID[brush.type].name.toLowerCase()} ${COLORS[brush.color].name.toLowerCase()} habis`); return true }
    if (saved.length < MAX_STEMS) return false
    showToast(`Maksimal ${MAX_STEMS} tangkai`)
    return true
  }
  const placed = (next) => {
    const b = next.at(-1)
    commit(next)
    setSel(b.id)
    setSpark({ ...b, key: Date.now() })
  }
  const put = (x, y) => full() || placed(addStem(saved, brush.type, brush.color, x, y))
  const zone = (z) => full() || placed(addToZone(saved, brush.type, brush.color, z))
  const edit = (f) => commit(saved.map((b) => (b.id === sel ? { ...b, ...f(b) } : b)))
  const layer = (front) => { const rest = saved.filter((b) => b.id !== sel); commit(front ? [...rest, picked] : [picked, ...rest]) }
  const remove = () => { commit(saved.filter((b) => b.id !== sel)); setSel(null) }

  const point = (e) => {
    const svg = e.currentTarget
    const m = svg.getScreenCTM().inverse()
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m)
    return { x: p.x, y: p.y }
  }
  const down = (e) => {
    if (drag.current) return
    const id = e.target.closest('[data-stem]')?.dataset.stem
    const p = point(e)
    const b = saved.find((x) => x.id === id)
    drag.current = { pid: e.pointerId, id, p, dx: b ? b.x - p.x : 0, dy: b ? b.y - p.y : 0, moved: false, next: null }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    if (id) setSel(id)
  }
  const move = (e) => {
    const d = drag.current
    if (!d || d.pid !== e.pointerId) return
    const p = point(e)
    if (!d.moved && Math.hypot(p.x - d.p.x, p.y - d.p.y) < 3) return
    d.moved = true
    if (!d.id) return
    d.next = saved.map((b) => (b.id === d.id ? { ...b, ...clamp(p.x + d.dx, p.y + d.dy) } : b))
    setLive(d.next)
  }
  const up = (e) => {
    const d = drag.current
    if (!d || d.pid !== e.pointerId) return
    drag.current = null
    if (d.next) commit(d.next)
    else if (!d.id && !d.moved && d.p.y < 135) put(d.p.x, d.p.y)
    else if (!d.id) setSel(null)
    setLive(null)
  }
  const cancel = () => { drag.current = null; setLive(null) }
  const key = (e) => {
    const step = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]
    const id = e.target.dataset?.stem
    if (!id) return
    if (step) { e.preventDefault(); commit(saved.map((b) => (b.id === id ? { ...b, ...clamp(b.x + step[0], b.y + step[1]) } : b))) }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(id) }
    if (e.key === 'Delete' || e.key === 'Backspace') { commit(saved.filter((b) => b.id !== id)); setSel(null) }
  }

  const at = picked && (picked.x < 76 ? 'left' : picked.x > 124 ? 'right' : 'center')
  const type = FLOWER_BY_ID[brush.type]
  const tools = [
    ['Perbesar', ZoomIn, () => edit((b) => ({ s: Math.min(1.5, +(b.s + 0.15).toFixed(2)) }))],
    ['Perkecil', ZoomOut, () => edit((b) => ({ s: Math.max(0.6, +(b.s - 0.15).toFixed(2)) }))],
    ['Putar', RotateCw, () => edit((b) => ({ a: (b.a + 20) % 360 }))],
    ['Ke depan', BringToFront, () => layer(true)],
    ['Ke belakang', SendToBack, () => layer(false)],
    ['Hapus', Trash2, remove],
  ]

  return (
    <Screen header={<Header title="Susun buketmu" subtitle="Langkah 3 dari 5" backTo="/byo/wrapping" right={<CloseByo />} />}
      footer={<TotalFooter><Button full disabled={!layout.length} onClick={() => { setLayout(saved); navigate('/byo/notes') }}>Lanjut</Button></TotalFooter>}>
      <StepBar current={2} />
      <div className="studio relative mx-4 overflow-hidden rounded-[32px] pt-12">
        <Bouquet blooms={layout} wrapId={draft.wrappingId} fillers={draft.fillers} className="relative mx-auto h-[330px] w-full touch-none select-none" title="Area susun buket" selected={sel} spark={spark} empty="Ketuk di sini"
          describe={(b) => `${FLOWER_BY_ID[b.type].name} ${COLORS[b.color].name.toLowerCase()}, ${placeName(b)}`}
          handlers={{ onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel, onKeyDown: key }} />
        <button onClick={back} disabled={!undo.length} className="absolute left-3 top-3 flex h-11 items-center gap-1.5 rounded-full bg-white/85 px-4 text-sm font-medium disabled:opacity-40"><Undo2 size={17} /> Urungkan</button>
        <span className="absolute right-3 top-3 rounded-full bg-mauve-ink px-3 py-2 text-sm font-medium text-white">{layout.length} tangkai</span>
      </div>

      <div className="min-h-[76px] px-4 pt-3" aria-live="polite">
        {picked ? (
          <div className="grid grid-cols-6 rounded-3xl bg-mauve-ink py-1.5 text-white">{tools.map(([l, I, f]) => <button key={l} onClick={f} className="flex min-h-12 flex-col items-center justify-center gap-1 text-xs rounded-2xl transition active:scale-[.97]"><I size={19} />{l}</button>)}</div>
        ) : <p className="rounded-3xl bg-white p-4 text-center text-sm">Pilih bunga, lalu <b>ketuk tempatnya</b> di buket. <b>Geser</b> bunga untuk memindahkan.</p>}
      </div>

      <div className="space-y-5 px-5 pb-6 pt-3">
        <section>
          <h2 className="mb-2 font-display text-xl">Pilih bunga</h2>
          <div className="grid grid-cols-4 gap-2">
            {FLOWER_TYPES.map((f) => (
              <button key={f.id} aria-pressed={brush.type === f.id} onClick={() => setBrush({ type: f.id, color: f.colors.includes(brush.color) ? brush.color : f.colors[0] })} className={`overflow-hidden rounded-2xl border-[3px] bg-white pb-1.5 text-xs font-medium leading-tight transition active:scale-[.97] ${brush.type === f.id ? 'border-berry' : 'border-transparent'}`}>
                <FlowerPhoto typeId={f.id} colorId={brush.type === f.id ? brush.color : f.colors[0]} className="mb-1 h-16 w-full" />{f.name}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            {type.colors.map((c) => <button key={c} aria-label={COLORS[c].name} aria-pressed={brush.color === c} onClick={() => setBrush({ ...brush, color: c })} className={`grid h-11 w-11 place-items-center rounded-full border-[3px] transition active:scale-[.97] ${brush.color === c ? 'border-berry' : 'border-transparent'}`}><span className="h-8 w-8 rounded-full border border-black/15" style={{ background: COLORS[c].hex }} /></button>)}
            <span className="ml-auto text-right text-sm"><b>{rupiah(type.price)}/tangkai</b><br />Sisa {Math.max(0, left)}</span>
          </div>
          <p key={brush.type} className="animate-fade-up mt-2 rounded-2xl bg-marigold px-4 py-3 text-sm"><b>{type.name}:</b> {type.meaning}</p>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl">Taruh {type.name.toLowerCase()} di</h2>
          <div className="grid grid-cols-3 gap-2">{[['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']].map(([z, l]) => <Button key={z} variant={at === z ? 'primary' : 'secondary'} aria-pressed={at === z} className="!px-2" onClick={() => zone(z)}>{at === z && <Check size={17} />}{l}</Button>)}</div>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl">Susun otomatis</h2>
          <div className="grid grid-cols-3 gap-2">{Object.entries(TEMPLATES).map(([k, [l, f]]) => <Button key={k} variant={tpl === k ? 'primary' : 'secondary'} aria-pressed={tpl === k} className="!gap-1 !px-1 text-sm" disabled={!layout.length} onClick={() => { commit(f(saved), k); setSel(null) }}>{tpl === k && <Check size={16} />}{l}</Button>)}</div>
        </section>
      </div>
    </Screen>
  )
}
