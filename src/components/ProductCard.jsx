import { Link } from 'react-router-dom'
import { Heart, Star } from 'lucide-react'
import Bouquet from './Bouquet'
import { useStore } from '../store'
import { rupiah } from '../lib/format'

export default function ProductCard({ product, className = '' }) {
  const liked = useStore((s) => s.wishlist.includes(product.id))
  const toggle = useStore((s) => s.toggleWishlist)
  return (
    <div className={`relative rounded-3xl bg-white p-2.5 shadow-[0_2px_12px_rgba(91,69,75,0.06)] ${className}`}>
      <Link to={`/product/${product.id}`} className="block">
        <div className="rounded-[20px] bg-blush/70 px-3 pt-3">
          <Bouquet blooms={product.blooms} wrapId={product.wrap} fillers={product.fillers} className="mx-auto h-36 w-full" title={product.name} />
        </div>
        <div className="px-1.5 pb-1 pt-2.5">
          <h3 className="truncate text-[15px] font-medium">{product.name}</h3>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-bold tabular-nums">{rupiah(product.price)}</span>
            <span className="flex items-center gap-0.5 text-xs text-mauve-soft">
              <Star size={12} className="fill-[#E8B15A] text-[#E8B15A]" /> {product.rating}
            </span>
          </div>
        </div>
      </Link>
      <button
        onClick={() => toggle(product.id)}
        className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm"
        aria-label={liked ? `Hapus ${product.name} dari wishlist` : `Simpan ${product.name} ke wishlist`}
        aria-pressed={liked}
      >
        <Heart size={17} className={liked ? 'fill-dusty-dark text-dusty-dark' : 'text-mauve'} />
      </button>
    </div>
  )
}
