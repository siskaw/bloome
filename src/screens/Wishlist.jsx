import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { Header, Screen, CartButton } from '../components/layout'
import { Button, EmptyState } from '../components/ui'
import ProductCard from '../components/ProductCard'
import { useStore } from '../store'
import { PRODUCT_BY_ID } from '../data/catalog'

export default function Wishlist() {
  const navigate = useNavigate()
  const items = useStore((s) => s.wishlist).map((id) => PRODUCT_BY_ID[id]).filter((p) => p && !p.hidden)
  return (
    <Screen nav header={<Header title="Wishlist" subtitle={`${items.length} produk tersimpan`} right={<CartButton />} />}>
      {items.length ? (
        <div className="grid grid-cols-2 gap-3 px-5 pb-8">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <EmptyState icon={Heart} title="Wishlist masih kosong" desc="Ketuk ikon hati pada produk yang kamu suka untuk menyimpannya di sini."
          action={<Button onClick={() => navigate('/explore')}>Jelajahi toko</Button>} />
      )}
    </Screen>
  )
}
