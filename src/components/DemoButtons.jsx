import { useNavigate } from 'react-router-dom'
import { ShoppingBag, Store } from 'lucide-react'
import { useStore } from '../store'
import { Button } from './ui'

// Masuk ke akun contoh tanpa daftar. `only` menampilkan satu peran saja (untuk pindah peran).
export default function DemoButtons({ only, className = '' }) {
  const navigate = useNavigate()
  const enter = (role) => {
    useStore.getState().enterDemo(role)
    setTimeout(() => navigate(role === 'owner' ? '/owner' : '/home', { replace: true }))
  }
  return (
    <div className={`grid gap-2 ${only ? '' : 'grid-cols-2'} ${className}`}>
      {[['customer', 'Pelanggan', ShoppingBag], ['owner', 'Pemilik toko', Store]].filter(([r]) => !only || r === only).map(([r, l, I]) => (
        <Button key={r} variant="secondary" full onClick={() => enter(r)}><I size={18} className="shrink-0 text-berry" />{only ? `Pindah: lihat sebagai ${l.toLowerCase()}` : l}</Button>
      ))}
    </div>
  )
}
