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
    <article ref={box} className={`group flex min-w-0 flex-col rounded-[24px] border border-line bg-white p-3 ${className}`}>
      <div className="relative">
        <Link to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true" className="block transition active:scale-[.97]">
          <Arch item={p} className="aspect-square rounded-2xl" />
        </Link>
        {p.bestSeller && <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-marigold px-2.5 py-1 text-[11px] font-bold leading-none">Terlaris</span>}
        <button onClick={() => toggle(p.id)} aria-pressed={liked} aria-label={liked ? `Hapus ${p.name} dari wishlist` : `Simpan ${p.name} ke wishlist`}
          className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white before:absolute before:-inset-1">
          <Heart size={17} key={String(liked)} className={liked ? 'bump fill-berry text-berry' : ''} />
        </button>
      </div>
      <Link to={`/product/${p.id}`} className="block flex-1 pt-3">
        <h3 className="line-clamp-2 min-h-10 text-[15px] font-medium leading-5">{p.name}</h3>
        <p className="mt-1.5 flex items-center gap-1 text-xs text-mauve-soft"><Star size={12} className="fill-[#E8B15A] text-[#E8B15A]" /> {p.stock === 0 ? 'Stok habis' : p.reviews ? `${p.rating} (${p.reviews})` : 'Baru'}</p>
        <p className="mt-1.5 text-lg font-bold leading-6 tabular-nums text-berry">{rupiah(p.price)}</p>
      </Link>
      <button onClick={addNow} disabled={p.stock === 0} aria-label={`Tambah ${p.name} ke keranjang`} className={`mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white transition active:scale-[.97] disabled:bg-blush disabled:text-mauve-soft ${done ? 'bg-leaf' : 'bg-berry'}`}>
        {p.stock === 0 ? 'Habis' : done ? <><Check size={17} /> Masuk</> : <><Plus size={17} /> Keranjang</>}
      </button>
    </article>
  )
}
