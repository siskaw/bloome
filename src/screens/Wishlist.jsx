import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { Screen, CartButton } from '../components/layout'
import { Button, EmptyState } from '../components/ui'
import ProductCard from '../components/ProductCard'
import { useStore } from '../store'
import { PRODUCT_BY_ID } from '../data/catalog'

export default function Wishlist() {
  const navigate = useNavigate()
  const items = useStore((s) => s.wishlist).map((id) => PRODUCT_BY_ID[id]).filter((p) => p && !p.hidden)
  return (
    <Screen nav>
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <div>
          <h1 className="font-display text-[28px]">Wishlist</h1>
          <p className="text-sm text-mauve-soft">{items.length} produk tersimpan</p>
        </div>
        <CartButton />
      </div>
      {items.length ? (
        <div className="grid grid-cols-2 gap-4 px-5 pb-8">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <EmptyState icon={Heart} title="Wishlist masih kosong" desc="Ketuk ikon hati pada produk yang kamu suka untuk menyimpannya di sini."
          action={<Button onClick={() => navigate('/explore')}>Jelajahi toko</Button>} />
      )}
    </Screen>
  )
}
