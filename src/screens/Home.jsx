import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Bell, MessageCircle, Pause, Play, Search, TicketPercent, Truck } from 'lucide-react'
import { Screen, CartButton } from '../components/layout'
import { Button, SectionTitle } from '../components/ui'
import { Photo } from '../components/ItemArt'
import MenuIcon from '../components/MenuIcon'
import Bouquet from '../components/Bouquet'
import ProductCard, { Arch } from '../components/ProductCard'
import { isActive, orderStatus, TAB_LABEL } from '../lib/orders'
import { calmMotion } from '../lib/motion'
import { useAccount, useStore } from '../store'
import { CATEGORIES, COLORS, FLOWER_BY_ID, OCCASIONS, onSale, PRODUCT_BY_ID as P, VOUCHERS } from '../data/catalog'
import { DEPTS } from '../data/shop'
import { PHOTOS } from '../data/photos'
import { countdownLabel, daysUntil, nextOccurrence, rupiah } from '../lib/format'

const HEROES = [
  { title: 'Make every moment bloom.', cta: 'Lihat bouquet', to: '/shop/flowers', photo: '1487530903081-59e0e3331512' },
  { title: 'Rangkai pakai tanganmu.', cta: 'Masuk DIY Studio', to: '/shop/diy', photo: PHOTOS['kit-first-bloom'] },
  { title: 'Kado kecil, rasa besar.', cta: 'Buka Gift Corner', to: '/shop/gift', photo: PHOTOS['box-window'] },
  { title: 'Segarkan sudut rumahmu.', cta: 'Pilih vas', to: '/shop/vase', photo: PHOTOS['vas-ruffle'] },
]

// Hero bergeser sendiri; berhenti saat disentuh, dijeda, atau perangkat meminta gerak minimal.
function Hero({ children }) {
  const navigate = useNavigate()
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(() => !calmMotion())
  const start = useRef(null)
  useEffect(() => {
    if (!play) return
    const t = setTimeout(() => setI((i + 1) % HEROES.length), 4500)
    return () => clearTimeout(t)
  }, [i, play])
  const drag = (x) => {
    const d = x - start.current
    start.current = null
    if (Math.abs(d) > 40) { setPlay(false); setI((i + (d < 0 ? 1 : HEROES.length - 1)) % HEROES.length) }
  }
  return (
    <section className="relative h-[380px] touch-pan-y overflow-hidden rounded-b-[32px] bg-mauve-ink text-white" aria-label="Sorotan toko"
      onPointerDown={(e) => { start.current = e.clientX }} onPointerUp={(e) => start.current !== null && drag(e.clientX)} onPointerCancel={() => { start.current = null }}>
      {HEROES.map((h, j) => (
        <div key={h.to} aria-hidden={i !== j} className={`absolute inset-0 transition-opacity duration-700 ${i === j ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
          <Photo id={h.photo} width={900} className={`h-full w-full ${i === j ? 'hero-zoom' : ''}`} />
        </div>
      ))}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/5 to-black/80" />
      <div className="relative flex h-full flex-col">
        {children}
        <div key={i} className="animate-fade-up mt-auto px-5 pb-3">
          <h1 className="max-w-[260px] font-display text-3xl">{HEROES[i].title}</h1>
          <div className="mt-3 flex items-center justify-between">
            <Button size="sm" className="!h-10" onClick={() => navigate(HEROES[i].to)}>{HEROES[i].cta} <ArrowRight size={16} /></Button>
            <button onClick={() => setPlay(!play)} aria-label={play ? 'Jeda sorotan' : 'Putar sorotan'} className="relative grid h-8 w-8 place-items-center rounded-full bg-black/40 before:absolute before:-inset-1.5">{play ? <Pause size={14} /> : <Play size={14} />}</button>
          </div>
        </div>
        <div className="flex gap-1.5 px-5 pb-4">
          {HEROES.map((h, j) => <button key={h.to} onClick={() => { setPlay(false); setI(j) }} aria-label={`Sorotan ${j + 1}`} aria-current={i === j} className="flex h-6 flex-1 items-center"><span className={`h-1 w-full rounded-full ${i === j ? 'bg-marigold' : 'bg-white/45'}`} /></button>)}
        </div>
      </div>
    </section>
  )
}

const MENU = [
  ...DEPTS.map((d) => [d.id, `/shop/${d.id}`, d.name, d.bg]),
  ['byo', '/byo', 'Rangkai', '#CDEFFB'], ['budget', '/budget', 'Budget', '#D5ECD9'], ['moments', '/moments', 'Momen', '#FFDDE7'],
]

const PLAY = ['rose', 'tulip', 'gerbera', 'hydrangea']

// Mini perangkai: ketuk bunga dan warna, buket langsung berubah.
function MiniStudio() {
  const navigate = useNavigate()
  const [type, setType] = useState('rose')
  const [color, setColor] = useState('red')
  const t = FLOWER_BY_ID[type]
  const pick = (id) => { setType(id); if (!FLOWER_BY_ID[id].colors.includes(color)) setColor(FLOWER_BY_ID[id].colors[0]) }
  const go = () => { useStore.getState().upsertDraftFlower({ typeId: type, colorId: color, qty: 7 }); navigate('/byo/flowers') }
  return (
    <section className="mt-8 bg-marigold px-5 py-7">
      <h2 className="font-display text-2xl leading-tight">Coba rangkai, sekarang juga.</h2>
      <div key={type + color} className="animate-pop"><Bouquet blooms={Array.from({ length: 7 }, () => ({ type, color }))} wrapId="ivory-satin" fillers={['babys-breath']} className="mx-auto mt-1 h-52 w-full" title={`Buket ${t.name} ${COLORS[color].name.toLowerCase()}`} /></div>
      <div className="grid grid-cols-4 gap-1.5">{PLAY.map((id) => <button key={id} aria-pressed={type === id} onClick={() => pick(id)} className={`min-h-10 rounded-full text-xs font-medium transition active:scale-[.97] ${type === id ? 'bg-mauve-ink text-white' : 'bg-white/60'}`}>{FLOWER_BY_ID[id].name}</button>)}</div>
      <div className="mt-3 flex items-center justify-center gap-2">{t.colors.map((c) => <button key={c} aria-label={COLORS[c].name} aria-pressed={color === c} onClick={() => setColor(c)} className={`grid h-11 w-11 place-items-center rounded-full border-2 transition active:scale-[.97] ${color === c ? 'border-mauve-ink' : 'border-transparent'}`}><span className="h-7 w-7 rounded-full border border-black/15" style={{ background: COLORS[c].hex }} /></button>)}</div>
      <Button full variant="dark" className="mt-5" onClick={go}>Lanjutkan, 7 tangkai {rupiah(t.price * 7)}</Button>
    </section>
  )
}

// Semua kotak info di Home memakai ukuran yang sama: judul 14 tebal, keterangan 12, tinggi minimal 72.
const BOX = 'flex min-h-[72px] w-full items-center gap-3.5 rounded-2xl px-5 py-3.5 text-left'
const BoxText = ({ title, sub }) => <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold leading-snug">{title}</span><span className="mt-0.5 block truncate text-xs opacity-85">{sub}</span></span>

const shortLabel = (v) => (v.type === 'percent' ? `Diskon ${v.value}%, maks. Rp${Math.round(v.max / 1000)}rb` : v.label)

function VoucherStrip() {
  const picked = useStore((s) => s.checkout.voucher)
  const { setCheckout, showToast } = useStore.getState()
  return Object.values(VOUCHERS).map((v, i) => {
    const on = picked === v.code
    return (
      <div key={v.code} className={`${BOX} text-white ${i % 2 ? 'bg-leaf' : 'bg-berry'}`}>
        <TicketPercent size={22} className="wiggle shrink-0" />
        <BoxText title={v.code} sub={shortLabel(v)} />
        <button onClick={() => { setCheckout({ voucher: on ? '' : v.code }); showToast(on ? 'Voucher dilepas' : 'Voucher dipakai saat checkout') }} aria-pressed={on} className="relative h-8 shrink-0 rounded-full bg-white px-4 text-xs font-medium text-mauve-ink before:absolute before:-inset-1.5">{on ? 'Dipakai' : 'Pakai'}</button>
      </div>
    )
  })
}

export default function Home() {
  const navigate = useNavigate()
  const account = useAccount()
  const { user, moments, orders } = useStore()
  const [spot, setSpot] = useState('vas-luna')
  const best = onSale().filter((p) => p.bestSeller)
  const upcoming = moments
    .map((m) => ({ ...m, days: daysUntil(nextOccurrence(m.date, m.yearly)) }))
    .filter((m) => m.days >= 0 && m.days <= 30)
    .sort((a, b) => a.days - b.days)[0]
  const active = orders.find(isActive)
  const diy = onSale().filter((p) => p.dept === 'diy')
  const look = ['vas-luna', 'lilin-peony', 'mug-daisy', 'tray-bloom'].filter((id) => !P[id].hidden)
  const shown = look.includes(spot) ? spot : look[0]

  return (
    <Screen nav>
      <Hero>
        <div className="flex items-center justify-between px-5 pb-3 pt-4">
          <div className="min-w-0"><p className="truncate text-xs">{account ? `Halo, ${user.name}` : 'Selamat datang'}</p><span className="font-display text-2xl tracking-wide">BLOOMÉ</span></div>
          <div className="flex gap-2 text-mauve-ink">
            <CartButton />
            {account
              ? <Link to="/profile" aria-label="Profil" className="grid h-10 w-10 place-items-center rounded-full bg-marigold font-display text-lg">{account.profile?.photo ? <img src={account.profile.photo} alt="" className="h-10 w-10 rounded-full object-cover" /> : user.name.charAt(0)}</Link>
              : <Link to="/login" className="grid h-10 place-items-center rounded-full bg-marigold px-4 text-sm font-medium">Masuk</Link>}
          </div>
        </div>
        <button onClick={() => navigate('/explore?focus=1')} className="mx-5 flex h-11 items-center gap-2.5 rounded-full bg-white px-4 text-sm text-mauve-soft"><Search size={17} /> Cari bunga, vas, atau kado</button>
      </Hero>

      <nav aria-label="Menu toko" className="mx-5 mt-4 grid grid-cols-4 gap-y-4 rounded-3xl bg-white px-1 py-4">
        {MENU.map(([id, to, label, bg]) => <Link key={id} to={to} className="group"><MenuIcon id={id} label={label} bg={bg} /></Link>)}
      </nav>

      <div className="mt-5 grid gap-3 px-5">
        {account?.prefs?.promo !== false && <VoucherStrip />}
        {active && <Link to={`/order/${active.id}`} className={`${BOX} bg-mauve text-white`}><Truck size={22} className="shrink-0" /><BoxText title={TAB_LABEL[orderStatus(active)]} sub={active.id} /><ArrowRight size={17} className="shrink-0" /></Link>}
        {upcoming && account?.prefs?.moment !== false && <Link to={`/explore?category=${OCCASIONS.find((o) => o.id === upcoming.occasion)?.category || ''}`} className={`${BOX} bg-[#FFE3B8]`}><Bell size={22} className="shrink-0" /><BoxText title={upcoming.title} sub={`${countdownLabel(upcoming.days)}, cari bunganya`} /><ArrowRight size={17} className="shrink-0" /></Link>}
        <Link to="/chat" className={`${BOX} bg-mauve-ink text-white`}><MessageCircle size={22} className="shrink-0 text-marigold" /><BoxText title="Tanya toko" sub="Stok, susunan, atau pengiriman" /><ArrowRight size={17} className="shrink-0" /></Link>
      </div>

      <section className="reveal mt-8">
        <div className="px-5"><SectionTitle title="Paling disayang" action="Lihat semua" onAction={() => navigate('/explore')} /></div>
        <div className="grid grid-cols-2 gap-3 px-5">{best.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <MiniStudio />

      <section className="reveal mt-8 px-5">
        <SectionTitle title="Untuk momen apa?" />
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((c, i) => (
            <Link key={c.id} to={`/explore?category=${c.id}`} className={`group relative overflow-hidden rounded-2xl text-white transition active:scale-[.97] h-32`}>
              <Photo id={PHOTOS[['tulip-garden', 'golden-hour', 'forever-red', 'little-joy'][i]]} width={420} className="h-full w-full transition duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" /><b className="absolute bottom-3 left-3 font-display text-lg">{c.label}</b>
            </Link>
          ))}
        </div>
      </section>

      {shown && (
        <section className="mt-8 bg-leaf px-5 py-7 text-white">
          <h2 className="font-display text-2xl">Sudut meja impian</h2>
          <div key={shown} className="animate-fade-up mt-4"><Arch item={P[shown]} width={800} className="h-56 rounded-3xl" /></div>
          <div className="mt-3 grid grid-cols-4 gap-2">{look.map((id) => <button key={id} aria-label={P[id].name} aria-pressed={shown === id} onClick={() => setSpot(id)} className={`overflow-hidden rounded-2xl border-[3px] transition active:scale-[.97] ${shown === id ? 'border-marigold' : 'border-transparent'}`}><Arch item={P[id]} width={200} className="aspect-square" /></button>)}</div>
          <div className="mt-4 flex items-center justify-between gap-3"><p><b className="block text-base">{P[shown].name}</b>{rupiah(P[shown].price)}</p><Link to={`/product/${shown}`} className="grid h-10 place-items-center rounded-full bg-marigold px-5 text-sm font-medium text-mauve-ink">Lihat</Link></div>
        </section>
      )}

      <section className="reveal mt-8 pb-8">
        <div className="px-5"><SectionTitle title="Bikin sendiri, yuk" action="DIY Studio" onAction={() => navigate('/shop/diy')} /></div>
        <div className="grid grid-cols-2 gap-3 px-5">{diy.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>
    </Screen>
  )
}
