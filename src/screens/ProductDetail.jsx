import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, ChevronRight, Flower2, Heart, MessageCircle, Palette, Star } from 'lucide-react'
import { Header, Screen, CartButton } from '../components/layout'
import { BottomSheet, Button, EmptyState, QuantitySelector } from '../components/ui'
import ProductCard, { Arch } from '../components/ProductCard'
import { flyToCart } from '../lib/motion'
import { ChatButton, ReviewList } from './Talk'
import { useStore } from '../store'
import { COLORS, FILLER_BY_ID, FLOWER_BY_ID, PRODUCTS, onSale, PRODUCT_BY_ID, stockOf, WRAP_BY_ID } from '../data/catalog'
import { DEPT_BY_ID } from '../data/shop'
import { rupiah } from '../lib/format'

// Barang pelengkap dari departemen lain (cross-sell).
const PAIR = {
  flowers: ['vas-luna', 'card-set', 'bag-bloom', 'lilin-peony'], diy: ['paper-dreamy', 'ribbon-satin', 'gunting-floris', 'vas-ruffle'],
  vase: ['tulip-garden', 'dried-mix', 'pure-lily', 'gunting-floris'], decor: ['box-window', 'card-set', 'little-joy', 'vas-senja'],
  gift: ['little-joy', 'lilin-peony', 'dome-rose', 'card-set'],
}

export default function ProductDetail() {
  const { id } = useParams()
  return <Detail key={id} p={PRODUCT_BY_ID[id]} />
}

function Detail({ p }) {
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [sheet, setSheet] = useState('')
  const submit = () => {
    if (sheet === 'cart') {
      flyToCart(document.querySelector('[role=dialog] img'))
      add(p.id, qty)
    }
    else {
      useStore.getState().setCheckout({ buyNow: { key: 'now', kind: 'product', productId: p.id, qty } })
      navigate('/checkout')
    }
    setSheet('')
  }
  const liked = useStore((s) => s.wishlist.includes(p?.id))
  const toggle = useStore((s) => s.toggleWishlist)
  const add = useStore((s) => s.addProductToCart)
  if (!p || p.hidden) return <Screen header={<Header title="Produk" />}><EmptyState icon={Flower2} title="Produk tidak ditemukan" /></Screen>

  const d = DEPT_BY_ID[p.dept]
  const info = p.info || [['Ukuran', p.size], ['Tangkai', `±${p.stems}`], ['Kirim', 'H+0 / H+1']]
  const contents = p.includes || [
    ...new Set(p.blooms.map((b) => `${FLOWER_BY_ID[b.type].name} ${COLORS[b.color].name.toLowerCase()}`)),
    `Wrapping ${WRAP_BY_ID[p.wrap].name}`, ...p.fillers.map((f) => FILLER_BY_ID[f].name),
  ]
  const pair = PAIR[p.dept].filter((x) => x !== p.id).map((x) => PRODUCT_BY_ID[x]).filter((x) => !x.hidden)
  const same = onSale().filter((x) => x.dept === p.dept && x.id !== p.id).sort((a, b) => (b.sub === p.sub) - (a.sub === p.sub)).slice(0, 5)
  const row = (title, list) => (
    <section className="mt-9"><h2 className="mb-3 font-display text-xl">{title}</h2>
      <div className="grid grid-cols-2 gap-4">{list.slice(0, 4).map((x) => <ProductCard key={x.id} product={x} />)}</div></section>
  )

  return (
    <Screen header={<Header title={d.title} right={<CartButton />} />}
      footer={!stockOf(p) ? <Button full disabled>Stok habis</Button> : <div className="flex gap-2"><ChatButton to={`/chat?product=${p.id}`} label="Tanya soal produk ini" /><Button variant="secondary" className="flex-1 !px-2" onClick={() => setSheet('cart')}>+ Keranjang</Button><Button className="flex-1 !px-2" onClick={() => setSheet('buy')}>Beli Sekarang</Button></div>}>
      <div className="relative mx-5">
        <Arch item={p} className="h-[380px] rounded-b-[36px] rounded-t-[180px]" width={800} />
        <button onClick={() => toggle(p.id)} aria-pressed={liked} aria-label={liked ? 'Hapus dari wishlist' : 'Simpan ke wishlist'} className="absolute bottom-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-white"><Heart size={20} className={liked ? 'fill-dusty-dark text-dusty-dark' : ''} /></button>
      </div>
      <div className="px-5 pb-8">
        <p className="mt-2 text-center text-xs text-mauve-soft">Foto hanya gambaran, hasil bisa sedikit berbeda</p>
        <section className="mt-4 rounded-3xl border border-line bg-white p-5">
          <h1 className="font-display text-3xl">{p.name}</h1>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-berry">{rupiah(p.price)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="flex h-8 items-center gap-1.5 rounded-full bg-ivory px-3"><Star size={14} className="fill-[#E8B15A] text-[#E8B15A]" />{p.reviews ? <><b>{p.rating}</b><span className="text-mauve-soft">({p.reviews})</span></> : 'Produk baru'}</span>
            <span className="flex h-8 items-center rounded-full bg-ivory px-3">{stockOf(p) ? `Stok ${stockOf(p)}` : 'Stok habis'}</span>
          </div>
          <p className="mt-4 text-mauve-soft">{p.description}</p>
          {p.reviews > 0 && <p className="mt-2 text-xs text-mauve-soft">Rating di atas adalah data contoh.</p>}
        </section>

        <dl className="mt-3 grid grid-cols-3 rounded-3xl border border-line bg-white py-4 text-center">
          {info.map(([l, v], i) => <div key={l} className={`flex flex-col items-center px-2 ${i ? 'border-l border-line' : ''}`}><dt className="text-xs text-mauve-soft">{l}</dt><dd className="mt-1 grid flex-1 place-items-center text-sm font-medium">{v}</dd></div>)}
        </dl>

        <section className="mt-3 rounded-3xl border border-line bg-white p-5">
          <h2 className="font-display text-xl">{p.blooms ? 'Komposisi' : 'Yang kamu dapat'}</h2>
          <ul className="mt-3 space-y-2.5 text-sm">{contents.map((c) => <li key={c} className="flex items-start gap-3"><span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-soft"><Check size={13} className="text-sage-dark" /></span>{c}</li>)}</ul>
        </section>

        <section className="mt-3 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {[p.blooms && [Palette, 'Rangkai versimu sendiri', 'Pilih bunga dan susun letaknya', '/byo'], [MessageCircle, 'Tanya toko', 'Soal stok, isi, atau pengiriman', `/chat?product=${p.id}`]].filter(Boolean).map(([I, t, d2, to]) => (
            <button key={t} onClick={() => navigate(to)} className="flex min-h-[72px] w-full items-center gap-4 px-5 text-left">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush text-berry"><I size={19} /></span>
              <span className="flex-1"><span className="block text-sm font-medium">{t}</span><span className="block text-xs text-mauve-soft">{d2}</span></span>
              <ChevronRight size={18} className="shrink-0 text-mauve-soft" />
            </button>
          ))}
        </section>

        <ReviewList productId={p.id} />
        {row('Cocok dipadukan', pair)}
        {row(`Lainnya di ${d.title}`, same)}
      </div>
      <BottomSheet open={!!sheet} title={p.name} onClose={() => setSheet('')} footer={<Button full onClick={submit}>{sheet === 'cart' ? 'Masukkan Keranjang' : 'Beli Sekarang'}</Button>}>
        <div className="flex gap-4"><Arch item={p} width={300} className="h-28 w-24 rounded-2xl" /><div><p className="text-xl font-bold">{rupiah(p.price * qty)}</p><p className="mt-1 text-sm text-mauve-soft">{info.map(([, v]) => v).join(' · ')}</p></div></div>
        <div className="mt-5 flex items-center justify-between"><span className="font-medium">Jumlah</span><QuantitySelector value={qty} max={Math.min(10, stockOf(p))} onChange={setQty} /></div>
      </BottomSheet>
    </Screen>
  )
}
