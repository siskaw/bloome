import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Check, Flower2, Pencil, Trash2, X } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { BottomSheet, Button, QuantitySelector, SimBadge } from '../components/ui'
import Bouquet from '../components/Bouquet'
import { exampleFor, FlowerPhoto, Photo } from '../components/ItemArt'
import { FILLER_PHOTOS, WRAP_PHOTOS } from '../data/photos'
import GreetingCard from '../components/GreetingCard'
import { ReviewList } from './Talk'
import { useStore } from '../store'
import { COLORS, FILLERS, FLOWER_BY_ID, FLOWER_TYPES, stemsLeft, WRAP_BY_ID, WRAPPINGS } from '../data/catalog'
import { giftLink, kindsOf } from '../lib/gift'
import { customBreakdown, draftBlooms, totalStems } from '../lib/pricing'
import { rupiah } from '../lib/format'

const STEPS = [
  { to: '/byo/flowers', label: 'Bunga' },
  { to: '/byo/wrapping', label: 'Wrapping' },
  { to: '/byo/arrange', label: 'Susun' },
  { to: '/byo/notes', label: 'Kartu' },
  { to: '/byo/preview', label: 'Ringkasan' },
]

// Rancangan tetap tersimpan, bisa dilanjutkan nanti.
export function CloseByo() {
  return <Link to="/home" replace aria-label="Tutup dan ke beranda" className="grid h-11 w-11 place-items-center rounded-full hover:bg-blush"><X size={22} /></Link>
}

export function StepBar({ current }) {
  return (
    <ol className="flex items-center gap-1 px-5 pb-3" aria-label="Langkah Bloom Your Own">
      {STEPS.map((s, i) => {
        const done = i < current
        const active = i === current
        const inner = (
          <>
            <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${active ? 'bg-mauve text-white' : done ? 'bg-sage text-white' : 'bg-white text-mauve-soft border border-line'}`}>
              {done ? <Check size={13} /> : i + 1}
            </span>
            <span className={`text-xs ${active ? 'font-bold' : 'sr-only'}`}>{s.label}</span>
          </>
        )
        return (
          <li key={s.to} className="flex flex-1 items-center gap-1" aria-current={active ? 'step' : undefined}>
            {done ? <Link to={s.to} replace className="flex items-center gap-1.5">{inner}</Link> : <span className="flex items-center gap-1.5">{inner}</span>}
            {i < STEPS.length - 1 && <span className={`mx-1 h-px flex-1 ${done ? 'bg-sage' : 'bg-line'}`} />}
          </li>
        )
      })}
    </ol>
  )
}

export function TotalFooter({ children }) {
  const draft = useStore((s) => s.draft)
  const { total } = customBreakdown(draft)
  return (
    <div className="flex items-center gap-4">
      <div>
        <p className="text-xs text-mauve-soft">Estimasi harga</p>
        <p className="text-sm font-bold tabular-nums">{rupiah(total)}</p>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}

function MiniPreview() {
  const draft = useStore((s) => s.draft)
  return (
    <div className="mx-5 rounded-[32px] bg-blush px-4 pb-3 pt-4 text-center">
      <Bouquet blooms={draftBlooms(draft)} wrapId={draft.wrappingId} fillers={draft.fillers} className="mx-auto h-52 w-full" title="Gambaran bentuk buket" />
      <p className="text-sm"><b>{totalStems(draft)} tangkai</b> · {draft.wrappingId ? WRAP_BY_ID[draft.wrappingId].name : 'belum pilih wrapping'}</p>
    </div>
  )
}

export function ByoIntro() {
  const navigate = useNavigate()
  const draft = useStore((s) => s.draft)
  const reset = useStore((s) => s.resetDraft)
  const hasDraft = draft.flowers.length > 0
  return (
    <Screen header={<Header title="Bloom Your Own" backTo="/home" right={<CloseByo />} />}
      footer={
        <div className="space-y-2">
          <Button full onClick={() => navigate('/byo/flowers')}>{hasDraft ? 'Lanjutkan rancangan' : 'Mulai merangkai'}</Button>
          {hasDraft && <Button full variant="ghost" onClick={() => { reset(); navigate('/byo/flowers') }}>Mulai dari awal</Button>}
        </div>
      }>
      <div className="px-5 pb-6">
        <div className="rounded-[32px] bg-blush px-6 pb-2 pt-8 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-mauve-soft">Your flowers, your story</p>
          <h1 className="mt-2 font-display text-3xl leading-tight">Rangkai bouquet impianmu</h1>
          <Photo id={exampleFor([{ typeId: 'rose', qty: 1 }])} alt="Contoh bouquet" width={700} className="mx-auto mb-4 mt-4 h-72 w-full rounded-b-[24px] rounded-t-[140px]" />
        </div>
        <h2 className="mt-6 font-display text-xl">Cara kerjanya</h2>
        <ol className="mt-3 space-y-3">
          {[
            ['Pilih bunga & warna', 'Kombinasikan jenis bunga, warna, dan jumlah tangkai.'],
            ['Pilih wrapping', 'Tentukan kertas pembungkus dan tambahan seperti eucalyptus.'],
            ['Susun posisinya', 'Ketuk atau geser tiap bunga ke kiri, kanan, atau tengah.'],
            ['Tulis kartu ucapan', 'Opsional, dengan beberapa pilihan desain kartu.'],
            ['Cek ringkasan & harga', 'Lihat rincian komponen dan total sebelum masuk keranjang.'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3 rounded-2xl border border-line bg-white p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-dusty font-bold text-mauve-ink">{i + 1}</span>
              <span><b className="block text-sm font-medium">{t}</b><span className="text-sm text-mauve-soft">{d}</span></span>
            </li>
          ))}
        </ol>
        <ReviewList custom />
      </div>
    </Screen>
  )
}

export function ByoFlowers() {
  const navigate = useNavigate()
  const draft = useStore((s) => s.draft)
  const upsert = useStore((s) => s.upsertDraftFlower)
  const remove = useStore((s) => s.removeDraftFlower)
  const [picker, setPicker] = useState(null) // { typeId, colorId, qty, editing }

  const open = (typeId, existing) => {
    const t = FLOWER_BY_ID[typeId]
    setPicker(existing ? { ...existing, editing: true } : { typeId, colorId: t.colors[0], qty: 3 })
  }
  const t = picker && FLOWER_BY_ID[picker.typeId]
  const left = picker ? stemsLeft(picker.typeId, picker.colorId) : 0

  return (
    <Screen header={<Header title="Pilih bunga" subtitle="Langkah 1 dari 5" backTo="/byo" right={<CloseByo />} />}
      footer={
        <TotalFooter>
          <Button full disabled={!draft.flowers.length} onClick={() => navigate('/byo/wrapping')}>Lanjut</Button>
        </TotalFooter>
      }>
      <StepBar current={0} />
      <MiniPreview />
      <div className="px-5 pb-6">
        {draft.flowers.length > 0 ? (
          <>
            <h2 className="mt-6 font-display text-xl">Bunga pilihanmu ({totalStems(draft)} tangkai)</h2>
            <ul className="mt-2 space-y-2">
              {draft.flowers.map((f) => (
                <li key={f.typeId + f.colorId} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5 pr-3">
                  <FlowerPhoto typeId={f.typeId} colorId={f.colorId} className="h-14 w-14 shrink-0 rounded-xl" />
                  <span className="flex-1 text-sm">
                    <b className="font-medium">{FLOWER_BY_ID[f.typeId].name} {COLORS[f.colorId].name.toLowerCase()}</b>
                    <br /><span className="text-mauve-soft">{f.qty} × {rupiah(FLOWER_BY_ID[f.typeId].price)}</span>
                  </span>
                  <button onClick={() => open(f.typeId, f)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-blush" aria-label="Ubah"><Pencil size={16} /></button>
                  <button onClick={() => remove(f.typeId, f.colorId)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-blush" aria-label="Hapus"><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-5 rounded-2xl bg-white p-4 text-sm text-mauve-soft"><Flower2 size={16} className="mr-1 inline" /> Pilih minimal satu jenis bunga untuk melanjutkan.</p>
        )}

        <h2 className="mt-6 font-display text-xl">Jenis bunga</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {FLOWER_TYPES.map((f) => (
            <button key={f.id} onClick={() => open(f.id)} className="rounded-3xl border border-line bg-white p-3 text-left transition hover:border-dusty">
              <FlowerPhoto typeId={f.id} colorId={f.colors[0]} width={400} className="h-36 w-full rounded-2xl" />
              <p className="mt-2 text-sm font-medium">{f.name}</p>
              <p className="text-xs text-mauve-soft">{rupiah(f.price)} / tangkai</p>
            </button>
          ))}
        </div>
      </div>

      <BottomSheet open={!!picker} title={t?.name || ''} onClose={() => setPicker(null)}
        footer={
          <Button full disabled={!left} onClick={() => {
            if (picker.editing && (picker.origColor ?? picker.colorId) !== picker.colorId) remove(picker.typeId, picker.origColor)
            upsert({ typeId: picker.typeId, colorId: picker.colorId, qty: picker.qty })
            setPicker(null)
          }}>
            {picker?.editing ? 'Simpan perubahan' : 'Tambahkan'} · {picker && rupiah(t.price * picker.qty)}
          </Button>
        }>
        {picker && (
          <>
            <FlowerPhoto typeId={picker.typeId} colorId={picker.colorId} width={700} className="h-52 w-full rounded-3xl" />
            <p className="mt-3 text-sm text-mauve-soft">Makna: {t.meaning}</p>
            <h4 className="mb-2 mt-4 font-display text-lg">Warna</h4>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Warna bunga">
              {t.colors.map((c) => (
                <button key={c} role="radio" aria-checked={picker.colorId === c}
                  onClick={() => setPicker({ ...picker, origColor: picker.origColor ?? picker.colorId, colorId: c, qty: Math.max(1, Math.min(picker.qty, stemsLeft(picker.typeId, c))) })}
                  className="flex flex-col items-center gap-1 text-xs">
                  <span className={`grid h-[66px] w-[66px] place-items-center rounded-full border-2 ${picker.colorId === c ? 'border-mauve' : 'border-transparent'}`}>
                    <FlowerPhoto typeId={picker.typeId} colorId={c} className="h-14 w-14 rounded-full" />
                  </span>
                  {COLORS[c].name}{!stemsLeft(picker.typeId, c) && ' (habis)'}
                </button>
              ))}
            </div>
            <h4 className="mb-2 mt-5 font-display text-lg">Jumlah tangkai <span className="font-normal">({left ? `stok ${left}` : 'habis'})</span></h4>
            <QuantitySelector value={picker.qty} min={1} max={Math.max(1, Math.min(24, left))} onChange={(qty) => setPicker({ ...picker, qty })} />
          </>
        )}
      </BottomSheet>
    </Screen>
  )
}

export function ByoWrapping() {
  const navigate = useNavigate()
  const draft = useStore((s) => s.draft)
  const setDraft = useStore((s) => s.setDraft)
  if (!draft.flowers.length) return <NeedFlowers />
  const toggleFiller = (id) =>
    setDraft({ fillers: draft.fillers.includes(id) ? draft.fillers.filter((x) => x !== id) : [...draft.fillers, id] })
  return (
    <Screen header={<Header title="Pilih wrapping" subtitle="Langkah 2 dari 5" backTo="/byo/flowers" right={<CloseByo />} />}
      footer={<TotalFooter><Button full disabled={!draft.wrappingId} onClick={() => navigate('/byo/arrange')}>Lanjut</Button></TotalFooter>}>
      <StepBar current={1} />
      <MiniPreview />
      <div className="px-5 pb-6">
        <h2 className="mt-6 font-display text-xl">Wrapping</h2>
        <div className="mt-2 space-y-2" role="radiogroup" aria-label="Wrapping">
          {WRAPPINGS.map((w) => {
            const on = draft.wrappingId === w.id
            return (
              <button key={w.id} role="radio" aria-checked={on} onClick={() => setDraft({ wrappingId: w.id })}
                className={`flex w-full items-center gap-3 rounded-2xl border bg-white p-3 text-left transition ${on ? 'border-mauve ring-1 ring-mauve' : 'border-line hover:border-dusty'}`}>
                <Photo id={WRAP_PHOTOS[w.id]} alt={w.name} width={200} ratio={1} className="h-16 w-16 shrink-0 rounded-xl" />
                <span className="flex-1">
                  <b className="block text-sm font-medium">{w.name}</b>
                  <span className="text-xs text-mauve-soft">{w.desc}</span>
                </span>
                <span className="text-sm font-bold tabular-nums">{rupiah(w.price)}</span>
              </button>
            )
          })}
        </div>
        <h2 className="mt-6 font-display text-xl">Tambahan <span className="font-normal text-mauve-soft">(opsional)</span></h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {FILLERS.map((x) => (
            <button key={x.id} aria-pressed={draft.fillers.includes(x.id)} onClick={() => toggleFiller(x.id)} className={`overflow-hidden rounded-2xl border-2 bg-white pb-2 text-center text-xs ${draft.fillers.includes(x.id) ? 'border-mauve' : 'border-line'}`}>
              <Photo id={FILLER_PHOTOS[x.id]} alt="" width={240} ratio={1} className="mb-1.5 h-20 w-full" />{x.name}<br /><b>+{rupiah(x.price)}</b>
            </button>
          ))}
        </div>
      </div>
    </Screen>
  )
}

function NeedFlowers() {
  const navigate = useNavigate()
  return (
    <Screen header={<Header title="Bloom Your Own" backTo="/home" />}>
      <div className="px-8 py-16 text-center">
        <Flower2 size={40} className="mx-auto text-dusty-dark" />
        <h2 className="mt-4 font-display text-xl">Pilih bunga dulu, ya</h2>
        <p className="mt-2 text-sm text-mauve-soft">Minimal satu jenis bunga diperlukan sebelum melihat ringkasan bouquet.</p>
        <Button className="mt-6" onClick={() => navigate('/byo/flowers', { replace: true })}>Pilih bunga</Button>
      </div>
    </Screen>
  )
}

export function ByoPreview() {
  const navigate = useNavigate()
  const draft = useStore((s) => s.draft)
  const addCustom = useStore((s) => s.addCustomToCart)
  if (!draft.flowers.length) return <NeedFlowers />
  if (!draft.wrappingId) return <Navigate to="/byo/wrapping" replace />
  const { lines, total } = customBreakdown(draft)
  const blooms = draftBlooms(draft)
  const addToCart = () => {
    addCustom({ name: 'Custom Bouquet', flowers: draft.flowers, wrappingId: draft.wrappingId, fillers: draft.fillers, card: draft.card, blooms, lines, price: total })
    navigate('/cart', { replace: true, state: { home: true } })
  }
  const editLink = (to) => <Link to={to} className="text-xs font-medium text-mauve-soft underline underline-offset-4">Ubah</Link>

  return (
    <Screen header={<Header title="Bouquet Preview" subtitle="Langkah 5 dari 5" backTo="/byo/notes" right={<CloseByo />} />}
      footer={<TotalFooter><Button full onClick={addToCart}>Tambah ke Keranjang</Button></TotalFooter>}>
      <StepBar current={4} />
      <div className="px-5 pb-6">
        <div className="rounded-[32px] bg-blush px-4 pb-3 pt-5 text-center">
          <Bouquet blooms={blooms} wrapId={draft.wrappingId} fillers={draft.fillers} className="mx-auto h-72 w-full animate-pop" title="Gambaran bentuk buket" />
          <Link to="/byo/arrange" className="mx-auto grid h-11 w-fit place-items-center px-4 text-sm font-medium text-berry underline underline-offset-4">Ubah susunan</Link>
        </div>
        <h2 className="mt-5 font-display text-xl">Bunga asli yang kamu pilih</h2>
        <div className="no-scrollbar -mx-5 mt-2 flex gap-3 overflow-x-auto px-5">
          {draft.flowers.map((f) => (
            <div key={f.typeId + f.colorId} className="w-28 shrink-0 text-xs"><FlowerPhoto typeId={f.typeId} colorId={f.colorId} width={300} className="mb-1.5 h-28 w-28 rounded-2xl" />{f.qty} × {FLOWER_BY_ID[f.typeId].name} {COLORS[f.colorId].name.toLowerCase()}</div>
          ))}
          <div className="w-28 shrink-0 text-xs"><Photo id={WRAP_PHOTOS[draft.wrappingId]} width={300} ratio={1} className="mb-1.5 h-28 w-28 rounded-2xl" />{WRAP_BY_ID[draft.wrappingId].name}</div>
          {draft.fillers.map((x) => <div key={x} className="w-28 shrink-0 text-xs"><Photo id={FILLER_PHOTOS[x]} width={300} ratio={1} className="mb-1.5 h-28 w-28 rounded-2xl" />{FILLERS.find((y) => y.id === x).name}</div>)}
        </div>

        <section className="mt-5 rounded-3xl bg-marigold p-5"><h2 className="font-display text-2xl">Arti buketmu</h2><ul className="mt-3 space-y-2">{kindsOf(blooms).map((k) => <li key={k} className="flex items-center gap-3 text-sm"><FlowerPhoto typeId={k} colorId={blooms.find((b) => b.type === k).color} className="h-11 w-11 rounded-full" /><span><b>{FLOWER_BY_ID[k].name}</b><br />{FLOWER_BY_ID[k].meaning}</span></li>)}</ul></section>

        {draft.card && <a href={giftLink(draft.card, { custom: { ...draft, blooms } })} target="_blank" rel="noreferrer" className="mt-4 grid min-h-12 place-items-center rounded-full bg-berry px-5 font-medium text-white">Lihat kartu hidup penerima</a>}

        <section className="mt-5 rounded-3xl border border-line bg-white p-4">
          <div className="flex items-center justify-between"><h2 className="font-display text-xl">Bunga</h2>{editLink('/byo/flowers')}</div>
          <p className="mt-1 text-sm text-mauve-soft">{draft.flowers.map((f) => `${f.qty} ${FLOWER_BY_ID[f.typeId].name} ${COLORS[f.colorId].name.toLowerCase()}`).join(', ')}</p>
          <div className="mt-4 flex items-center justify-between"><h2 className="font-display text-xl">Wrapping</h2>{editLink('/byo/wrapping')}</div>
          <p className="mt-1 text-sm text-mauve-soft">{WRAP_BY_ID[draft.wrappingId].name}{draft.fillers.length ? ` + ${draft.fillers.length} tambahan` : ''}</p>
          <div className="mt-4 flex items-center justify-between"><h2 className="font-display text-xl">Kartu ucapan</h2>{editLink('/byo/notes')}</div>
          {draft.card ? <GreetingCard card={draft.card} className="mt-2" /> : <p className="mt-1 text-sm text-mauve-soft">Tanpa kartu ucapan</p>}
        </section>

        <section className="mt-4 rounded-3xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl">Rincian harga</h2>
            <SimBadge>Estimasi</SimBadge>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.label} className="flex justify-between gap-3">
                <span>{l.label}{l.detail && <span className="block text-xs text-mauve-soft">{l.detail}</span>}</span>
                <span className="tabular-nums">{rupiah(l.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-dashed border-line pt-3 font-bold">
            <span>Total estimasi</span><span className="tabular-nums">{rupiah(total)}</span>
          </div>
        </section>
      </div>
    </Screen>
  )
}
