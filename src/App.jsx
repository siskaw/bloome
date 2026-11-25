import { HashRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { Toast } from './components/ui'
import { Splash, Onboarding, Login } from './screens/Intro'
import Home from './screens/Home'
import Explore from './screens/Explore'
import ProductDetail from './screens/ProductDetail'
import { ByoIntro, ByoFlowers, ByoWrapping, ByoPreview } from './screens/BloomYourOwn'
import BloomNotes from './screens/BloomNotes'
import Budget from './screens/Budget'
import Wishlist from './screens/Wishlist'
import Cart from './screens/Cart'
import Checkout from './screens/Checkout'
import { OrderConfirmation, OrderTracking, OrderHistory } from './screens/Orders'
import Moments from './screens/Moments'
import Profile from './screens/Profile'

const flows = [
  { to: '/home', title: 'Flow 1 · Pembelian reguler', desc: 'Home → Explore → Detail → Cart → Checkout → Tracking' },
  { to: '/byo', title: 'Flow 2 · Bloom Your Own', desc: 'Bunga → Warna → Wrapping → Kartu → Preview → Cart' },
  { to: '/budget', title: 'Flow 3 · Bloom on Budget', desc: 'Input budget → Rekomendasi → Detail → Cart' },
  { to: '/moments', title: 'Flow 4 · Bloom Moments', desc: 'Tambah momen → Tanggal → Simpan pengingat' },
]

function SidePanel() {
  return (
    <aside className="hidden w-[340px] shrink-0 lg:block">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-mauve-soft">Portfolio project · Interactive prototype</p>
      <h1 className="mt-3 font-display text-5xl text-mauve">BLOOMÉ</h1>
      <p className="mt-1 font-display text-lg italic text-mauve-soft">Make Every Moment Bloom.</p>
      <p className="mt-5 text-[15px] leading-relaxed text-mauve">
        Konsep mobile flower e-commerce: jelajahi bouquet siap pakai, rangkai bouquet sendiri dengan estimasi harga transparan,
        cari sesuai anggaran, dan simpan pengingat momen spesial.
      </p>
      <h2 className="mt-8 text-sm font-bold text-mauve">Coba user flow</h2>
      <ul className="mt-3 space-y-2">
        {flows.map((f) => (
          <li key={f.to}>
            <Link to={f.to} className="block rounded-2xl border border-[#E6D3D0] bg-white/70 px-4 py-3 transition hover:border-dusty hover:bg-white">
              <span className="block text-sm font-medium text-mauve">{f.title}</span>
              <span className="block text-xs text-mauve-soft">{f.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs leading-relaxed text-mauve-soft">
        Semua data, harga, pembayaran, dan status pesanan adalah simulasi. Tidak ada transaksi nyata.
      </p>
    </aside>
  )
}

function StatusBar() {
  return (
    <div className="hidden h-8 shrink-0 items-center justify-between bg-ivory px-7 pt-1 text-xs font-bold text-mauve sm:flex" aria-hidden="true">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <span className="flex items-end gap-0.5">{[4, 6, 8, 10].map((h) => <span key={h} className="w-[3px] rounded-sm bg-mauve" style={{ height: h }} />)}</span>
        <span className="h-2.5 w-5 rounded-[3px] border border-mauve p-px"><span className="block h-full w-3/4 rounded-[1px] bg-mauve" /></span>
      </span>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <div className="flex min-h-dvh items-center justify-center gap-20 sm:p-6">
        <SidePanel />
        <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-ivory sm:h-[852px] sm:max-h-[calc(100dvh-48px)] sm:w-[393px] sm:rounded-[48px] sm:border-[10px] sm:border-mauve-ink sm:shadow-[0_30px_80px_rgba(91,69,75,0.25)]">
          <StatusBar />
          <div className="relative min-h-0 flex-1">
            <Routes>
              <Route path="/" element={<Splash />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/login" element={<Login />} />
              <Route path="/home" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/byo" element={<ByoIntro />} />
              <Route path="/byo/flowers" element={<ByoFlowers />} />
              <Route path="/byo/wrapping" element={<ByoWrapping />} />
              <Route path="/byo/notes" element={<BloomNotes />} />
              <Route path="/byo/preview" element={<ByoPreview />} />
              <Route path="/notes" element={<BloomNotes />} />
              <Route path="/budget" element={<Budget />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order/:id/confirmed" element={<OrderConfirmation />} />
              <Route path="/order/:id" element={<OrderTracking />} />
              <Route path="/orders" element={<OrderHistory />} />
              <Route path="/moments" element={<Moments />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
            <Toast />
          </div>
        </div>
      </div>
    </HashRouter>
  )
}
