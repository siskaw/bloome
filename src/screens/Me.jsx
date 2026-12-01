import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Camera, ChevronDown, ChevronRight, Clock, Star, TicketPercent } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { BottomSheet, Button, EmptyState, Field, Modal, inputCls } from '../components/ui'
import ProductCard from '../components/ProductCard'
import ItemArt from '../components/ItemArt'
import { Avatar } from './Profile'
import { Stars } from './Talk'
import { useAccount, useStore } from '../store'
import { PRODUCT_BY_ID, VOUCHERS } from '../data/catalog'
import { hashPassword, newSalt, passwordError } from '../lib/auth'
import { isActive } from '../lib/orders'
import { shrink } from '../lib/proof'
import { formatDate, todayISO } from '../lib/format'

export const PREFS = { order: true, chat: true, promo: true, moment: true, hideName: false, history: true, calm: false }
export const usePrefs = () => ({ ...PREFS, ...useAccount()?.prefs })

const Group = ({ title, children }) => <section className="mb-4"><h2 className="mb-2 px-1 text-xs text-mauve-soft">{title}</h2><div className="divide-y divide-line overflow-hidden rounded-3xl bg-white">{children}</div></section>
const Row = ({ label, value, onClick, danger }) => <button onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-5 text-left text-sm"><span className={`flex-1 ${danger ? 'text-[#B03A4E]' : ''}`}>{label}</span>{value && <span className="max-w-[55%] truncate text-mauve-soft">{value}</span>}<ChevronRight size={16} className="shrink-0 text-mauve-soft" /></button>

function Toggle({ k, label, desc }) {
  const on = usePrefs()[k]
  return (
    <label className="flex min-h-16 cursor-pointer items-center gap-4 px-5 py-3 text-sm">
      <span className="flex-1">{label}<span className="block text-xs text-mauve-soft">{desc}</span></span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => useStore.getState().setPref(k, e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mauve ${on ? 'bg-berry' : 'bg-[#D9CBCB]'}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-6' : 'left-1'}`} /></span>
    </label>
  )
}

// ---------- Ubah profil ----------
const FIELDS = {
  name: { label: 'Nama', max: 30, check: (v) => (v.trim() ? '' : 'Nama wajib diisi') },
  bio: { label: 'Bio', max: 80, area: true },
  phone: { label: 'No. HP', max: 15, mode: 'tel', check: (v) => (!v || /^0\d{8,13}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Contoh: 081234567890') },
  gender: { label: 'Jenis kelamin', options: ['Perempuan', 'Laki-laki', 'Lainnya'] },
  birthday: { label: 'Tanggal lahir', type: 'date', check: (v) => (!v || v <= todayISO() ? '' : 'Tanggal belum terjadi') },
}
const mask = (p) => (p ? p.slice(0, 4) + '•'.repeat(Math.max(0, p.length - 6)) + p.slice(-2) : '')

export function EditProfile() {
  const account = useAccount()
  const user = useStore((s) => s.user)
  const { saveProfile, showToast } = useStore.getState()
  const [field, setField] = useState(null)
  const [v, setV] = useState('')
  const [er, setEr] = useState('')
  const p = account.profile || {}
  const f = FIELDS[field]
  const open = (k) => { setField(k); setV(k === 'name' ? account.name : p[k] || ''); setEr('') }
  const store = (patch) => {
    try { saveProfile(patch); return true } catch { showToast('Penyimpanan penuh. Coba foto lebih kecil.'); return false }
  }
  const save = () => {
    const e = f.check?.(v) || ''
    if (e) return setEr(e)
    if (store({ [field]: v.trim() })) { setField(null); showToast('Profil disimpan') }
  }
  const photo = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { if (store({ photo: await shrink(file) })) showToast('Foto profil diganti') } catch { showToast('Foto tidak bisa dibaca. Pakai JPG atau PNG.') }
  }
  return (
    <Screen header={<Header title="Ubah profil" />}>
      <div className="px-5 pb-8">
        <div className="mb-5 flex flex-col items-center gap-3 rounded-3xl bg-berry py-6">
          <Avatar account={account} className="h-20 w-20 text-2xl" />
          <div className="flex gap-2">
            <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-xs font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white"><Camera size={14} /> Ganti foto<input type="file" accept="image/*" onChange={photo} className="sr-only" /></label>
            {p.photo && <button onClick={() => store({ photo: '' })} className="h-9 rounded-full px-3 text-xs font-medium text-white">Hapus</button>}
          </div>
        </div>
        <Group title="Profil publik">
          <Row label="Nama" value={account.name} onClick={() => open('name')} />
          <Row label="Bio" value={p.bio || 'Atur sekarang'} onClick={() => open('bio')} />
        </Group>
        <Group title="Info pribadi (opsional)">
          <Row label="Jenis kelamin" value={p.gender || 'Atur sekarang'} onClick={() => open('gender')} />
          <Row label="Tanggal lahir" value={p.birthday ? formatDate(p.birthday) : 'Atur sekarang'} onClick={() => open('birthday')} />
          <Row label="No. HP" value={mask(p.phone) || 'Atur sekarang'} onClick={() => open('phone')} />
          <div className="flex min-h-14 items-center gap-3 px-5 text-sm"><span className="flex-1">Email</span><span className="max-w-[60%] truncate text-mauve-soft">{user.email}</span></div>
        </Group>
        <p className="px-1 text-xs text-mauve-soft">Tersimpan di browser ini saja. Untuk demo, gunakan data contoh.</p>
      </div>
      <BottomSheet open={!!f} title={f?.label || ''} onClose={() => setField(null)} footer={<Button full onClick={save}>Simpan</Button>}>
        {f && (f.options
          ? f.options.map((o) => <label key={o} className="flex min-h-12 items-center gap-3 text-sm"><input type="radio" name="opt" checked={v === o} onChange={() => setV(o)} className="h-5 w-5 accent-[#BE1E56]" />{o}</label>)
          : <Field label={f.label} error={er} hint={f.area ? `${v.length}/${f.max}` : undefined}>{f.area ? <textarea className={`${inputCls} min-h-24 resize-none`} maxLength={f.max} value={v} onChange={(e) => setV(e.target.value)} /> : <input className={inputCls} type={f.type || 'text'} inputMode={f.mode} maxLength={f.max} max={f.type === 'date' ? todayISO() : undefined} value={v} onChange={(e) => { setEr(''); setV(e.target.value) }} />}</Field>)}
      </BottomSheet>
    </Screen>
  )
}

// ---------- Pengaturan ----------
export function SettingsPage() {
  const navigate = useNavigate()
  const account = useAccount()
  const { logout, resetDemo } = useStore.getState()
  const [ask, setAsk] = useState('')
  const go = (to) => () => navigate(to)
  return (
    <Screen header={<Header title="Pengaturan" backTo="/profile" />}>
      <div className="px-5 pb-8">
        <Group title="Akun saya">
          <Row label="Profil" onClick={go('/me/edit')} />
          <Row label="Keamanan akun" onClick={go('/me/security')} />
          <Row label="Alamat saya" onClick={go('/checkout/address?mode=manage')} />
        </Group>
        <Group title="Pengaturan">
          <Row label="Notifikasi" onClick={go('/me/notifications')} />
          <Row label="Privasi" onClick={go('/me/privacy')} />
          {account && <Toggle k="calm" label="Kurangi gerakan" desc="Matikan animasi di aplikasi" />}
        </Group>
        <Group title="Bantuan">
          <Row label="Pusat bantuan" onClick={go('/me/help')} />
          <Row label="Pesan ke toko" onClick={go('/chat')} />
          <Row label="Tentang prototype" onClick={() => setAsk('about')} />
        </Group>
        <Group title="Data">
          <Row label="Reset data demo" onClick={() => setAsk('reset')} />
          {account && <Row label="Hapus akun" danger onClick={go('/me/delete')} />}
        </Group>
        {account && <Button full variant="secondary" onClick={() => setAsk('out')}>Keluar</Button>}
      </div>
      <BottomSheet open={ask === 'about'} title="Tentang prototype" onClose={() => setAsk('')}>
        <div className="space-y-3 pb-4 text-sm text-mauve-soft"><p><b className="text-mauve">BLOOMÉ</b> adalah konsep e-commerce satu toko bunga untuk portofolio System Analyst / Business Analyst.</p><p>Produk, harga, pembayaran, kurir, dan status pesanan adalah <b className="text-mauve">simulasi</b>. Tidak ada transaksi nyata. Data hanya ada di browser ini, dan password disimpan sebagai hash.</p><p>Foto berasal dari Unsplash dan hanya gambaran produk.</p></div>
      </BottomSheet>
      <Modal open={ask === 'out'} title="Keluar dari akun?" onClose={() => setAsk('')} actions={<><Button variant="secondary" className="flex-1" onClick={() => setAsk('')}>Batal</Button><Button className="flex-1" onClick={() => { logout(); setTimeout(() => navigate('/home', { replace: true })) }}>Keluar</Button></>}>Keranjang dan pesananmu kembali saat kamu masuk lagi.</Modal>
      <Modal open={ask === 'reset'} title="Reset data demo?" onClose={() => setAsk('')} actions={<><Button variant="secondary" className="flex-1" onClick={() => setAsk('')}>Batal</Button><Button className="flex-1" onClick={() => { resetDemo(); setTimeout(() => navigate('/login', { replace: true })) }}>Reset</Button></>}>Semua akun (termasuk pemilik), produk baru, stok, keranjang, dan pesanan di browser ini akan dihapus.</Modal>
    </Screen>
  )
}

export function NotificationPage() {
  return (
    <Screen header={<Header title="Notifikasi" subtitle="Simulasi, di dalam aplikasi" />}>
      <div className="px-5 pb-8"><Group title="Yang ingin kamu lihat">
        <Toggle k="order" label="Status pesanan" desc="Angka di tab Pesanan" />
        <Toggle k="chat" label="Pesan dari toko" desc="Angka di ikon pesan" />
        <Toggle k="promo" label="Promo dan voucher" desc="Kotak voucher di Home" />
        <Toggle k="moment" label="Pengingat momen" desc="Kotak momen di Home" />
      </Group></div>
    </Screen>
  )
}

export function PrivacyPage() {
  const n = useStore((s) => s.viewed?.length || 0)
  const { clearViewed, showToast } = useStore.getState()
  return (
    <Screen header={<Header title="Privasi" />}>
      <div className="px-5 pb-8">
        <Group title="Ulasan"><Toggle k="hideName" label="Samarkan namaku" desc="Di ulasan tampil seperti S***a" /></Group>
        <Group title="Riwayat">
          <Toggle k="history" label="Simpan produk yang dilihat" desc="Tampil di Profile, Dilihat" />
          <Row label="Hapus riwayat dilihat" value={`${n} produk`} onClick={() => { clearViewed(); showToast('Riwayat dihapus') }} />
        </Group>
      </div>
    </Screen>
  )
}

const usePassword = (account) => async (pw) => (await hashPassword(pw, account.salt || 'x')) === account.hash

export function SecurityPage() {
  const account = useAccount()
  const user = useStore((s) => s.user)
  const { setPassword, showToast } = useStore.getState()
  const verify = usePassword(account)
  const [f, setF] = useState({ old: '', next: '', again: '' })
  const [er, setEr] = useState({})
  const [busy, setBusy] = useState(false)
  if (account.demo) return <Screen header={<Header title="Keamanan akun" />}><p className="mx-5 rounded-3xl bg-white p-5 text-sm">Akun contoh tidak memakai password. Daftar akun sendiri untuk mencoba ganti password.</p></Screen>
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const x = { next: passwordError(f.next), again: f.next === f.again ? undefined : 'Password tidak sama' }
    if (!x.next && f.next === f.old) x.next = 'Pakai password yang berbeda'
    if (Object.values(x).some(Boolean)) return setEr(x)
    setBusy(true)
    try {
      if (!(await verify(f.old))) setEr({ old: 'Password lama salah' })
      else {
        const salt = newSalt()
        setPassword(user.email, { salt, hash: await hashPassword(f.next, salt) })
        setF({ old: '', next: '', again: '' })
        setEr({})
        showToast('Password diganti')
      }
    } catch (x2) { setEr({ old: x2.message }) }
    setBusy(false)
  }
  const input = (k, label, auto, hint) => <Field label={label} error={er[k]} hint={hint}><input type="password" className={inputCls} autoComplete={auto} value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setEr({ ...er, [k]: undefined }) }} /></Field>
  return (
    <Screen header={<Header title="Keamanan akun" />}>
      <form onSubmit={submit} noValidate className="space-y-4 px-5 pb-8">
        {input('old', 'Password lama', 'current-password')}{input('next', 'Password baru', 'new-password', 'Minimal 8 karakter, ada huruf dan angka')}{input('again', 'Ulangi password baru', 'new-password')}
        <Button full type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Ganti password'}</Button>
      </form>
    </Screen>
  )
}

export function DeletePage() {
  const navigate = useNavigate()
  const account = useAccount()
  const active = useStore((s) => s.orders.filter(isActive).length)
  const { deleteAccount, showToast } = useStore.getState()
  const verify = usePassword(account)
  const [pw, setPw] = useState('')
  const [er, setEr] = useState('')
  const reason = account.demo ? 'Akun contoh tidak bisa dihapus. Gunakan Reset data demo.' : active ? `Masih ada ${active} pesanan berjalan. Selesaikan atau batalkan dulu.` : ''
  const submit = async (e) => {
    e.preventDefault()
    try {
      if (!(await verify(pw))) return setEr('Password salah')
      deleteAccount()
      showToast('Akun dihapus')
      setTimeout(() => navigate('/home', { replace: true }))
    } catch (x) { setEr(x.message) }
  }
  return (
    <Screen header={<Header title="Hapus akun" />}>
      <div className="px-5 pb-8">
        {reason ? <p className="rounded-3xl bg-white p-5 text-sm">{reason}</p> : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <p className="rounded-3xl bg-white p-5 text-sm">Profil, pesanan, ulasan, pesan, wishlist, dan alamatmu dihapus permanen dan <b>tidak bisa dikembalikan</b>.</p>
            <Field label="Masukkan password untuk melanjutkan" error={er}><input type="password" autoComplete="current-password" className={inputCls} value={pw} onChange={(e) => { setPw(e.target.value); setEr('') }} /></Field>
            <Button full type="submit" disabled={!pw}>Hapus akun selamanya</Button>
          </form>
        )}
      </div>
    </Screen>
  )
}

// ---------- Aktivitas dan layanan ----------
export function ViewedPage() {
  const navigate = useNavigate()
  const list = (useStore((s) => s.viewed) || []).map((id) => PRODUCT_BY_ID[id]).filter((p) => p && !p.hidden)
  return <Screen header={<Header title="Terakhir dilihat" />}>{list.length ? <div className="grid grid-cols-2 gap-3 px-5 pb-8">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <EmptyState icon={Clock} title="Belum ada riwayat" desc="Produk yang kamu buka akan muncul di sini." action={<Button onClick={() => navigate('/explore')}>Jelajahi</Button>} />}</Screen>
}

export function MyReviews() {
  const list = useStore((s) => s.orders).filter((o) => o.rating)
  return (
    <Screen header={<Header title="Ulasanku" />}>
      {list.length ? <ul className="space-y-3 px-5 pb-8">{list.map((o) => <li key={o.id}><Link to={`/order/${o.id}`} className="flex gap-3 rounded-3xl bg-white p-4 text-sm"><div className="h-16 w-14 shrink-0"><ItemArt item={o.items[0].view} width={200} className="h-full w-full" /></div><span className="min-w-0 flex-1"><span className="block truncate font-medium">{o.items.map((i) => i.view.name).join(', ')}</span><Stars n={o.rating} size={13} />{o.review && <span className="block break-words">{o.review}</span>}{o.reviewReply && <span className="mt-1 block break-words text-xs text-mauve-soft">Balasan toko: {o.reviewReply}</span>}</span></Link></li>)}</ul>
        : <EmptyState icon={Star} title="Belum ada ulasan" desc="Beri ulasan setelah pesananmu diterima." />}
    </Screen>
  )
}

export function VoucherList() {
  const picked = useStore((s) => s.checkout.voucher)
  const { setCheckout, showToast } = useStore.getState()
  const list = Object.values(VOUCHERS)
  return (
    <Screen header={<Header title="Voucher saya" />}>
      {list.length ? <ul className="space-y-3 px-5 pb-8">{list.map((v) => { const on = picked === v.code; return <li key={v.code} className="flex items-center gap-3.5 rounded-2xl bg-white px-5 py-4 text-sm"><TicketPercent size={22} className="shrink-0 text-berry" /><span className="min-w-0 flex-1"><b>{v.code}</b><span className="block text-xs text-mauve-soft">{v.label}</span></span><button aria-pressed={on} onClick={() => { setCheckout({ voucher: on ? '' : v.code }); showToast(on ? 'Voucher dilepas' : 'Voucher dipakai saat checkout') }} className={`h-9 rounded-full px-4 text-xs font-medium ${on ? 'bg-sage-soft text-sage-dark' : 'bg-blush text-berry'}`}>{on ? 'Dipakai' : 'Pakai'}</button></li> })}</ul>
        : <EmptyState icon={TicketPercent} title="Belum ada voucher" desc="Voucher dari toko akan muncul di sini." />}
    </Screen>
  )
}

const FAQ = [
  ['Bagaimana membatalkan pesanan?', 'Buka Pesanan, pilih pesanannya, lalu Batalkan. Sebelum dikemas langsung batal. Setelah dikemas perlu persetujuan toko.'],
  ['Kapan saya harus membayar?', 'Dalam 15 menit setelah pesanan dibuat. Lewat dari itu pesanan batal otomatis dan stok kembali.'],
  ['Bagaimana tahu hasil custom bouquet?', 'Florist mengirim foto hasilnya. Setujui atau minta revisi satu kali. Tanpa jawaban 30 menit dianggap setuju.'],
  ['Bisa memilih kurir?', 'Bisa, di halaman checkout. Ongkirnya langsung masuk ke total.'],
  ['Bagaimana penerima melihat kartu QR?', 'Penerima memindai QR atau membuka link, tanpa perlu akun. Siapa pun yang punya link bisa membacanya.'],
  ['Apakah pembayarannya asli?', 'Tidak. Ini prototype portofolio, jadi jangan transfer uang sungguhan.'],
]
export function HelpPage() {
  const navigate = useNavigate()
  return (
    <Screen header={<Header title="Pusat bantuan" />} footer={<Button full onClick={() => navigate('/chat')}>Tanya toko</Button>}>
      <div className="mx-5 mb-8 divide-y divide-line overflow-hidden rounded-3xl bg-white">{FAQ.map(([q, a]) => <details key={q} className="group px-5"><summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 text-sm font-medium"><span className="flex-1 py-3">{q}</span><ChevronDown size={16} className="shrink-0 transition group-open:rotate-180" /></summary><p className="pb-4 text-sm text-mauve-soft">{a}</p></details>)}</div>
    </Screen>
  )
}
