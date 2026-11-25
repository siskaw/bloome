import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarHeart, ChevronRight, ClipboardList, Heart, Info, LogOut, MapPin, RotateCcw, Trash2 } from 'lucide-react'
import { Screen } from '../components/layout'
import { BottomSheet, Button, Modal } from '../components/ui'
import { useStore } from '../store'

export default function Profile() {
  const navigate = useNavigate()
  const { user, orders, wishlist, moments, addresses, logout, resetDemo, removeAddress } = useStore()
  const [sheet, setSheet] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const menu = [
    { icon: ClipboardList, label: 'Riwayat pesanan', meta: orders.length, onClick: () => navigate('/orders') },
    { icon: CalendarHeart, label: 'Bloom Moments', meta: moments.length, onClick: () => navigate('/moments') },
    { icon: Heart, label: 'Wishlist', meta: wishlist.length, onClick: () => navigate('/wishlist') },
    { icon: MapPin, label: 'Alamat tersimpan', meta: addresses.length, onClick: () => setSheet('address') },
    { icon: Info, label: 'Tentang prototype', onClick: () => setSheet('about') },
  ]

  return (
    <Screen nav>
      <div className="px-5 pb-8 pt-5">
        <h1 className="font-display text-[28px]">Profile</h1>
        <div className="mt-4 flex items-center gap-4 rounded-3xl bg-blush p-4">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-dusty font-display text-2xl text-mauve-ink">{(user?.name || 'B').charAt(0)}</span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{user?.name || 'Bloomers'}</p>
            <p className="truncate text-sm text-mauve-soft">{user?.guest ? 'Mode tamu' : user?.email || 'Belum masuk'}</p>
          </div>
        </div>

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
          <Button full variant="ghost" onClick={() => { logout(); navigate('/login', { replace: true }) }}><LogOut size={16} /> Keluar</Button>
        </div>
        <p className="mt-6 text-center text-xs text-mauve-soft">BLOOMÉ v1.0 · Prototype portofolio</p>
      </div>

      <BottomSheet open={sheet === 'address'} title="Alamat tersimpan" onClose={() => setSheet(null)}>
        {addresses.length ? (
          <ul className="space-y-2 pb-2">
            {addresses.map((a) => (
              <li key={a.id} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-3 text-sm">
                <MapPin size={16} className="mt-0.5 text-sage-dark" />
                <span className="flex-1"><b className="font-medium">{a.recipient}</b> · {a.phone}<br /><span className="text-mauve-soft">{a.address}</span></span>
                <button onClick={() => removeAddress(a.id)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-blush" aria-label="Hapus alamat"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        ) : <p className="pb-4 text-sm text-mauve-soft">Belum ada alamat. Alamat akan tersimpan otomatis saat checkout.</p>}
      </BottomSheet>

      <BottomSheet open={sheet === 'about'} title="Tentang prototype" onClose={() => setSheet(null)}>
        <div className="space-y-3 pb-4 text-sm leading-relaxed text-mauve-soft">
          <p><b className="text-mauve">BLOOMÉ</b> adalah konsep aplikasi mobile flower e-commerce untuk portofolio Business Analyst / System Analyst / UI-UX.</p>
          <p>Seluruh produk, harga, pembayaran, notifikasi, dan status pesanan adalah <b className="text-mauve">simulasi</b>. Tidak ada transaksi, pengiriman, atau penyimpanan data di server. Data demo hanya tersimpan di browser ini (localStorage).</p>
          <p>Ilustrasi bouquet dibuat sebagai vektor dari komponen bunga yang dipilih, sehingga preview Bloom Your Own selalu sesuai pilihan pengguna.</p>
        </div>
      </BottomSheet>

      <Modal open={confirmReset} title="Reset data demo?" onClose={() => setConfirmReset(false)}
        actions={<>
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmReset(false)}>Batal</Button>
          <Button variant="dark" className="flex-1" onClick={() => { resetDemo(); setConfirmReset(false); navigate('/login', { replace: true }) }}>Reset</Button>
        </>}>
        Keranjang, pesanan, wishlist, momen, dan alamat demo di browser ini akan dihapus.
      </Modal>
    </Screen>
  )
}
