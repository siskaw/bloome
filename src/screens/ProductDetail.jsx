import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Flower2, Heart, Ruler, Star, Truck } from 'lucide-react'
import { Header, Screen, CartButton } from '../components/layout'
import { Button, EmptyState, QuantitySelector } from '../components/ui'
import Bouquet from '../components/Bouquet'
import ProductCard from '../components/ProductCard'
import { useStore } from '../store'
import { CATEGORY_BY_ID, COLORS, FILLER_BY_ID, FLOWER_BY_ID, PRODUCTS, PRODUCT_BY_ID, WRAP_BY_ID } from '../data/catalog'
import { rupiah } from '../lib/format'

export default function ProductDetail() {
  const { id } = useParams()
  const p = PRODUCT_BY_ID[id]
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const liked = useStore((s) => s.wishlist.includes(id))
  const toggle = useStore((s) => s.toggleWishlist)
  const add = useStore((s) => s.addProductToCart)

  if (!p) return <Screen header={<Header title="Produk" />}><EmptyState icon={Flower2} title="Produk tidak ditemukan" /></Screen>

  const composition = Object.values(
    p.blooms.reduce((acc, b) => {
      const k = b.type + b.color
      acc[k] = acc[k] || { ...b, n: 0 }
      acc[k].n++
      return acc
    }, {}),
  )
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)

  return (
    <Screen
      header={<Header title="" right={<CartButton />} />}
      footer={
        <div className="flex items-center gap-3">
          <QuantitySelector value={qty} onChange={setQty} />
          <Button className="flex-1" onClick={() => add(p.id, qty)}>Tambah · {rupiah(p.price * qty)}</Button>
        </div>
      }
    >
      <div className="relative mx-5 rounded-[32px] bg-blush px-6 pt-6">
        <Bouquet blooms={p.blooms} wrapId={p.wrap} fillers={p.fillers} className="mx-auto h-72 w-full animate-pop" title={p.name} />
        <button onClick={() => toggle(p.id)} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm"
          aria-label={liked ? 'Hapus dari wishlist' : 'Simpan ke wishlist'} aria-pressed={liked}>
          <Heart size={20} className={liked ? 'fill-dusty-dark text-dusty-dark' : ''} />
        </button>
      </div>

      <div className="px-5 pb-6 pt-5">
        <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-medium text-sage-dark">{CATEGORY_BY_ID[p.category].name}</span>
        <h1 className="mt-3 font-display text-[28px] leading-tight">{p.name}</h1>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-2xl font-bold tabular-nums">{rupiah(p.price)}</span>
          <span className="flex items-center gap-1 text-sm text-mauve-soft">
            <Star size={15} className="fill-[#E8B15A] text-[#E8B15A]" /> <b className="font-medium text-mauve">{p.rating}</b> ({p.reviews} ulasan)
          </span>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-mauve-soft">{p.description}</p>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            [Ruler, 'Ukuran', p.size],
            [Flower2, 'Tangkai', `±${p.stems}`],
            [Truck, 'Kirim', 'H+0 / H+1'],
          ].map(([Icon, l, v]) => (
            <div key={l} className="rounded-2xl border border-line bg-white px-2 py-3">
              <Icon size={18} className="mx-auto text-sage-dark" />
              <p className="mt-1 text-[11px] text-mauve-soft">{l}</p>
              <p className="text-sm font-bold">{v}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 font-bold">Komposisi</h2>
        <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
          {composition.map((c) => (
            <li key={c.type + c.color} className="flex items-center gap-3 px-4 py-3">
              <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: COLORS[c.color].hex }} />
              <span className="flex-1">{FLOWER_BY_ID[c.type].name} {COLORS[c.color].name.toLowerCase()}</span>
              <span className="text-mauve-soft">{FLOWER_BY_ID[c.type].meaning}</span>
            </li>
          ))}
          <li className="flex items-center gap-3 px-4 py-3">
            <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: WRAP_BY_ID[p.wrap].color }} />
            <span className="flex-1">Wrapping {WRAP_BY_ID[p.wrap].name}</span>
          </li>
          {p.fillers.map((f) => (
            <li key={f} className="flex items-center gap-3 px-4 py-3"><span className="h-4 w-4 rounded-full bg-sage-soft" /><span>{FILLER_BY_ID[f].name}</span></li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-mauve-soft">Kartu ucapan bisa ditambahkan saat checkout. Ilustrasi dan stok bersifat simulasi.</p>

        <button onClick={() => navigate('/byo')} className="mt-5 w-full rounded-2xl bg-blush p-4 text-left text-sm">
          <b className="font-medium">Ingin versi sendiri?</b> Rangkai bouquet dengan bunga dan warna pilihanmu di Bloom Your Own →
        </button>

        {related.length > 0 && (
          <>
            <h2 className="mb-3 mt-8 font-display text-xl">Mungkin kamu suka</h2>
            <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
              {related.map((r) => <ProductCard key={r.id} product={r} className="w-40 shrink-0" />)}
            </div>
          </>
        )}
      </div>
    </Screen>
  )
}
