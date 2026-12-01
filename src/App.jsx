import { useEffect } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAccount, useOwner, useStore } from './store'
import { OwnerHome, OwnerOrder, OwnerOrders, OwnerProducts, OwnerVouchers } from './screens/Owner'
import { Toast } from './components/ui'
import { Splash, Onboarding } from './screens/Intro'
import DemoButtons from './components/DemoButtons'
import Login, { RequireAuth, RequireOwner } from './screens/Login'
import Home from './screens/Home'
import Explore from './screens/Explore'
import ProductDetail from './screens/ProductDetail'
import { ByoIntro, ByoFlowers, ByoWrapping, ByoPreview } from './screens/BloomYourOwn'
import BloomNotes from './screens/BloomNotes'
import Payment from './screens/Payment'
import Gift from './screens/Gift'
import { Chat, OwnerChat, OwnerTalk } from './screens/Talk'
import { DeletePage, EditProfile, HelpPage, MyReviews, NotificationPage, PrivacyPage, SecurityPage, SettingsPage, ViewedPage, VoucherList } from './screens/Me'
import Shop from './screens/Shop'
import ByoArrange from './screens/Arrange'
import Budget from './screens/Budget'
import Wishlist from './screens/Wishlist'
import Cart from './screens/Cart'
import Checkout, { AddressPage, PaymentPage, VoucherPage } from './screens/Checkout'
import { OrderConfirmation, OrderTracking, OrderHistory } from './screens/Orders'
import Moments from './screens/Moments'
import Profile from './screens/Profile'

const flows = [
  { to: '/home', title: 'Flow 1 · Pembelian reguler', desc: 'Detail → Keranjang / Beli Sekarang → Checkout → Bayar → Pesanan Saya' },
  { to: '/byo', title: 'Flow 2 · Bloom Your Own', desc: 'Bunga → Wrapping → Susun → Kartu → Preview → Cart' },
  { to: '/budget', title: 'Flow 3 · Bloom on Budget', desc: 'Input budget → Rekomendasi → Detail → Cart' },
  { to: '/moments', title: 'Flow 4 · Bloom Moments', desc: 'Tambah momen → Tanggal → Simpan pengingat' },
]

function SidePanel() {
  return (
    <aside className="hidden w-[340px] shrink-0 lg:block">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-mauve-soft">Portfolio project · Interactive prototype</p>
      <h1 className="mt-3 font-display text-5xl text-mauve">BLOOMÉ</h1>
      <p className="mt-1 font-display text-lg italic text-mauve-soft">Make Every Moment Bloom.</p>
      <p className="mt-5 text-base leading-relaxed text-mauve">
        Konsep mobile flower e-commerce: toko bunga dengan DIY Studio, vas, dekor, dan Gift Corner. Rangkai bouquet sendiri dengan harga transparan
        dan simpan pengingat momen spesial.
      </p>
      <h2 className="mb-2 mt-6 font-display text-xl text-mauve">Coba tanpa daftar</h2>
      <DemoButtons />
      <h2 className="mt-6 font-display text-xl text-mauve">Coba user flow</h2>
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

// Pemilik yang sedang masuk selalu berada di sisi pemilik.
function RoleGuard({ children }) {
  const owner = useOwner()
  const calm = useAccount()?.prefs?.calm
  useEffect(() => { document.documentElement.dataset.calm = calm ? '1' : '0' }, [calm])
  const { pathname } = useLocation()
  useEffect(() => {
    const sweep = () => useStore.getState().sweepExpired()
    sweep()
    const t = setInterval(sweep, 5000)
    return () => clearInterval(t)
  }, [])
  return owner && !pathname.startsWith('/owner') && !pathname.startsWith('/card/') ? <Navigate to="/owner" replace /> : children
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
            <RoleGuard><Routes>
              <Route path="/" element={<Splash />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/login" element={<Login />} />
              <Route path="/home" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/byo" element={<ByoIntro />} />
              <Route path="/byo/flowers" element={<ByoFlowers />} />
              <Route path="/byo/wrapping" element={<ByoWrapping />} />
              <Route path="/byo/arrange" element={<ByoArrange />} />
              <Route path="/byo/notes" element={<BloomNotes />} />
              <Route path="/byo/preview" element={<ByoPreview />} />
              <Route path="/notes" element={<BloomNotes />} />
              <Route path="/shop/:dept" element={<Shop />} />
              <Route path="/card/:code" element={<Gift />} />
              <Route path="/chat" element={<RequireAuth><Chat /></RequireAuth>} />
              <Route path="/owner/talk" element={<RequireOwner><OwnerTalk /></RequireOwner>} />
              <Route path="/owner/chat/:email" element={<RequireOwner><OwnerChat /></RequireOwner>} />
              <Route path="/me/edit" element={<RequireAuth><EditProfile /></RequireAuth>} />
              <Route path="/me/settings" element={<SettingsPage />} />
              <Route path="/me/notifications" element={<RequireAuth><NotificationPage /></RequireAuth>} />
              <Route path="/me/privacy" element={<RequireAuth><PrivacyPage /></RequireAuth>} />
              <Route path="/me/security" element={<RequireAuth><SecurityPage /></RequireAuth>} />
              <Route path="/me/delete" element={<RequireAuth><DeletePage /></RequireAuth>} />
              <Route path="/me/viewed" element={<ViewedPage />} />
              <Route path="/me/reviews" element={<RequireAuth><MyReviews /></RequireAuth>} />
              <Route path="/me/vouchers" element={<VoucherList />} />
              <Route path="/me/help" element={<HelpPage />} />
              <Route path="/budget" element={<Budget />} />
              <Route path="/wishlist" element={<RequireAuth><Wishlist /></RequireAuth>} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
              <Route path="/checkout/address" element={<RequireAuth><AddressPage /></RequireAuth>} />
              <Route path="/checkout/voucher" element={<RequireAuth><VoucherPage /></RequireAuth>} />
              <Route path="/checkout/payment" element={<RequireAuth><PaymentPage /></RequireAuth>} />
              <Route path="/order/:id/confirmed" element={<RequireAuth><OrderConfirmation /></RequireAuth>} />
              <Route path="/order/:id/pay" element={<RequireAuth><Payment /></RequireAuth>} />
              <Route path="/order/:id" element={<RequireAuth><OrderTracking /></RequireAuth>} />
              <Route path="/orders" element={<RequireAuth><OrderHistory /></RequireAuth>} />
              <Route path="/moments" element={<RequireAuth><Moments /></RequireAuth>} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/owner" element={<RequireOwner><OwnerHome /></RequireOwner>} />
              <Route path="/owner/orders" element={<RequireOwner><OwnerOrders /></RequireOwner>} />
              <Route path="/owner/order/:id" element={<RequireOwner><OwnerOrder /></RequireOwner>} />
              <Route path="/owner/products" element={<RequireOwner><OwnerProducts /></RequireOwner>} />
              <Route path="/owner/vouchers" element={<RequireOwner><OwnerVouchers /></RequireOwner>} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes></RoleGuard>
            <Toast />
          </div>
        </div>
      </div>
    </HashRouter>
  )
}
