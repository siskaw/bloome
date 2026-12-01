import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Heart, Plus, Star } from 'lucide-react'
import ItemArt from './ItemArt'
import { useStore } from '../store'
import { flyToCart } from '../lib/motion'
import { rupiah } from '../lib/format'
import { DEPT_BY_ID } from '../data/shop'

// Bingkai lengkung ala jendela toko bunga, dipakai kartu dan halaman detail.
export function Arch({ item, className = '', width }) {
  const d = DEPT_BY_ID[item.dept]
  return (
    <div className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: `linear-gradient(170deg, ${d.bg}, ${d.deep})` }}>
      <ItemArt item={item} width={width} round="" className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-110" />
    </div>
  )
}

export default function ProductCard({ product: p, className = '' }) {
  const liked = useStore((s) => s.wishlist.includes(p.id))
  const toggle = useStore((s) => s.toggleWishlist)
  const add = useStore((s) => s.addProductToCart)
  const box = useRef(null)
  const [done, setDone] = useState(false)
  const addNow = () => {
    const before = useStore.getState().cart
    add(p.id)
    if (useStore.getState().cart === before) return
    flyToCart(box.current?.querySelector('img'))
    setDone(true)
    setTimeout(() => setDone(false), 1200)
  }
  return (
    <article ref={box} className={`group flex min-w-0 flex-col rounded-[20px] bg-white p-2 ${className}`}>
      <div className="relative">
        <Link to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true" className="block transition active:scale-[.97]">
          <Arch item={p} className="aspect-square rounded-[14px]" />
        </Link>
        {p.bestSeller && <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-marigold px-2 py-0.5 text-xs font-medium">Terlaris</span>}
        <button onClick={() => toggle(p.id)} aria-pressed={liked} aria-label={liked ? `Hapus ${p.name} dari wishlist` : `Simpan ${p.name} ke wishlist`}
          className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white before:absolute before:-inset-1.5">
          <Heart size={15} key={String(liked)} className={liked ? 'bump fill-berry text-berry' : ''} />
        </button>
      </div>
      <Link to={`/product/${p.id}`} className="block flex-1 px-1 pt-2.5">
        <h3 className="truncate text-sm font-medium" title={p.name}>{p.name}</h3>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2">
          <p className="text-base font-bold tabular-nums text-berry">{rupiah(p.price)}</p>
          <p className="flex items-center gap-1 text-xs text-mauve-soft">{p.stock !== 0 && p.reviews ? <><Star size={11} className="fill-[#E8B15A] text-[#E8B15A]" />{p.rating}</> : p.stock !== 0 ? 'Baru' : ''}</p>
        </div>
      </Link>
      <button onClick={addNow} disabled={p.stock === 0} aria-label={`Tambah ${p.name} ke keranjang`} className={`relative mt-2.5 flex h-9 w-full items-center justify-center gap-1 rounded-full text-sm font-medium transition before:absolute before:inset-x-0 before:-inset-y-1 active:scale-[.97] disabled:bg-ivory disabled:text-mauve-soft ${done ? 'bg-leaf text-white' : 'bg-blush text-berry'}`}>
        {p.stock === 0 ? 'Habis' : done ? <><Check size={15} /> Masuk</> : <><Plus size={15} /> Keranjang</>}
      </button>
    </article>
  )
}
