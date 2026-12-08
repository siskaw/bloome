import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAccount, useOwner, useStore } from './store'
import { OwnerHome, OwnerOrder, OwnerOrders, OwnerProducts, OwnerVouchers } from './screens/Owner'
import { Toast } from './components/ui'
import { Splash, Onboarding } from './screens/Intro'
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

export default function App() {
  return (
    <HashRouter>
      <div className="flex min-h-dvh justify-center">
        <div className="relative flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-ivory sm:shadow-[0_0_40px_rgba(91,69,75,0.12)]">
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
