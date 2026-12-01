import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, CalendarHeart, ChevronRight, Heart, Info, LogOut, MapPin, RotateCcw } from 'lucide-react'
import { Screen } from '../components/layout'
import { BottomSheet, Button, Modal } from '../components/ui'
import DemoButtons from '../components/DemoButtons'
import { unread } from '../lib/reviews'
import { OrderShortcuts } from './Orders'
import { useAccount, useStore } from '../store'

export default function Profile() {
  const navigate = useNavigate()
  const { user, orders, wishlist, moments, addresses, logout, resetDemo } = useStore()
  const account = useAccount()
  const [sheet, setSheet] = useState(null)
  const [confirmOut, setConfirmOut] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const menu = [
    { icon: MessageCircle, label: 'Pesan ke toko', meta: unread(account, 'c') || undefined, onClick: () => navigate('/chat') },
    { icon: CalendarHeart, label: 'Bloom Moments', meta: moments.length, onClick: () => navigate('/moments') },
    { icon: Heart, label: 'Wishlist', meta: wishlist.length, onClick: () => navigate('/wishlist') },
    { icon: MapPin, label: 'Alamat tersimpan', meta: addresses.length, onClick: () => navigate('/checkout/address?mode=manage') },
    { icon: Info, label: 'Tentang prototype', onClick: () => setSheet('about') },
  ]

  return (
    <Screen nav>
      <div className="px-5 pb-8 pt-5">
        <h1 className="font-display text-[28px]">Profile</h1>
        <div className="mt-4 flex items-center gap-4 rounded-3xl bg-blush p-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-dusty font-display text-2xl text-mauve-ink">{(user?.name || 'B').charAt(0)}</span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{account?.name || 'Tamu'}</p>
            <p className="truncate text-sm text-mauve-soft">{account ? user.email : 'Belum masuk'}</p>
          </div>
        </div>

        {!account && <div className="mt-3 grid grid-cols-2 gap-3"><Button onClick={() => navigate('/login', { state: { from: '/profile' } })}>Masuk</Button><Button variant="secondary" onClick={() => navigate('/login?mode=register', { state: { from: '/profile' } })}>Daftar</Button></div>}
        {account?.demo && <DemoButtons only="owner" className="mt-3" />}
        <OrderShortcuts />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[['Pesanan', orders.length], ['Wishlist', wishlist.length], ['Momen', moments.length]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-line bg-white py-3"><p className="font-display text-xl">{v}</p><p className="text-xs text-mauve-soft">{l}</p></div>
          ))}
        </div>

        <ul className="mt-5 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {menu.map(({ icon: Icon, label, meta, onClick }) => (
            <li key={label}>
              <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-ivory">
                <Icon size={19} className="text-sage-dark" />
                <span className="flex-1 text-[15px]">{label}</span>
                {meta !== undefined && <span className="text-sm text-mauve-soft">{meta}</span>}
                <ChevronRight size={18} className="text-mauve-soft" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-5 space-y-2">
          <Button full variant="secondary" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> Reset data demo</Button>
          {!account && <Button full variant="ghost" onClick={() => navigate('/login?role=owner')}>Masuk sebagai pemilik toko</Button>}
          {account && <Button full variant="ghost" onClick={() => setConfirmOut(true)}><LogOut size={16} /> Keluar</Button>}
        </div>
        <p className="mt-6 text-center text-xs text-mauve-soft">BLOOMÉ v1.0 · Prototype portofolio</p>
      </div>

      <BottomSheet open={sheet === 'about'} title="Tentang prototype" onClose={() => setSheet(null)}>
        <div className="space-y-3 pb-4 text-sm leading-relaxed text-mauve-soft">
          <p><b className="text-mauve">BLOOMÉ</b> adalah konsep aplikasi mobile flower e-commerce untuk portofolio Business Analyst / System Analyst / UI-UX.</p>
          <p>Seluruh produk, harga, pembayaran, notifikasi, dan status pesanan adalah <b className="text-mauve">simulasi</b>. Tidak ada transaksi, pengiriman, atau penyimpanan data di server. Data demo hanya tersimpan di browser ini (localStorage), dan password disimpan sebagai hash.</p>
          <p>Foto berasal dari fotografer di Unsplash dan hanya gambaran produk.</p>
        </div>
      </BottomSheet>

      <Modal open={confirmOut} title="Keluar dari akun?" onClose={() => setConfirmOut(false)}
        actions={<><Button variant="secondary" className="flex-1" onClick={() => setConfirmOut(false)}>Batal</Button><Button variant="dark" className="flex-1" onClick={() => { logout(); navigate('/home', { replace: true }) }}>Keluar</Button></>}>
        Keranjang dan pesananmu tersimpan, dan kembali saat kamu masuk lagi.
      </Modal>
      <Modal open={confirmReset} title="Reset data demo?" onClose={() => setConfirmReset(false)}
        actions={<>
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmReset(false)}>Batal</Button>
          <Button variant="dark" className="flex-1" onClick={() => { resetDemo(); setConfirmReset(false); navigate('/login', { replace: true }) }}>Reset</Button>
        </>}>
        Semua akun (termasuk pemilik), produk baru, stok, keranjang, pesanan, wishlist, momen, dan alamat demo di browser ini akan dihapus.
      </Modal>
    </Screen>
  )
}
