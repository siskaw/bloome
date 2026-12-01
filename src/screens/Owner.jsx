import { useState } from 'react'
import { Link, NavLink, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Boxes, ClipboardList, LayoutDashboard, LogOut, MessageCircle, Pencil, Plus, Search, TicketPercent } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { BottomSheet, Button, Chip, EmptyState, Field, Modal, QuantitySelector, SimBadge, inputCls } from '../components/ui'
import DemoButtons from '../components/DemoButtons'
import ItemArt, { FlowerPhoto } from '../components/ItemArt'
import GreetingCard from '../components/GreetingCard'
import { useStore } from '../store'
import { COURIERS, PAYMENT_METHODS, PRODUCTS, PRODUCT_BY_ID, WRAP_BY_ID, FILLER_BY_ID, originalPhoto, STEM_LIST, stemsLeft, stockOf } from '../data/catalog'
import { unsplash } from '../data/photos'
import { DEPTS, DEPT_BY_ID } from '../data/shop'
import { GiftQR } from './Gift'
import { unread } from '../lib/reviews'
import { giftsOf } from '../lib/gift'
import { proofState, shrink } from '../lib/proof'
import { cancelReason, orderStatus } from '../lib/orders'
import { formatDate, formatDateTime, rupiah, toISODate, todayISO } from '../lib/format'

const LOW = 5

// Semua pesanan pelanggan dalam satu daftar.
function useOrders() {
  const { accounts, user } = useStore()
  const demo = !!accounts[user?.email]?.demo // akun contoh hanya melihat pesanan contoh
  return Object.entries(accounts)
    .filter(([, a]) => !!a.demo === demo)
    .flatMap(([email, a]) => (a.data?.orders || []).map((o) => ({ ...o, email, customer: a.name })))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
const ownerStatus = (o) => {
  const s = orderStatus(o)
  if (s !== 'packed') return s
  return o.cancelRequest ? 'request' : o.stage === 0 ? 'new' : proofState(o) === 'ok' ? 'pack' : proofState(o) === 'wait' ? 'proof' : 'photo'
}
const TABS = [['new', 'Perlu dikemas'], ['photo', 'Perlu foto'], ['proof', 'Menunggu setuju'], ['pack', 'Perlu dikirim'], ['request', 'Minta batal'], ['unpaid', 'Belum bayar'], ['shipped', 'Dikirim'], ['done', 'Selesai'], ['cancelled', 'Batal']]
const LABEL = Object.fromEntries(TABS)
const isSale = (o) => !o.cancelled && (o.payment === 'cod' ? o.stage === 3 : o.paid !== false)

function OwnerNav() {
  const { accounts, user } = useStore()
  const chats = Object.values(accounts).filter((a) => a.role !== 'owner' && !!a.demo === !!accounts[user?.email]?.demo).reduce((n, a) => n + unread(a, 's'), 0)
  const todo = useOrders().filter((o) => ['new', 'photo', 'pack', 'request'].includes(ownerStatus(o))).length
  return (
    <nav aria-label="Menu pemilik" className="grid shrink-0 grid-cols-5 bg-mauve pb-[max(env(safe-area-inset-bottom),6px)] pt-2 text-white">
      {[['/owner', 'Ringkasan', LayoutDashboard], ['/owner/orders', 'Pesanan', ClipboardList], ['/owner/products', 'Produk', Boxes], ['/owner/talk', 'Chat', MessageCircle], ['/owner/vouchers', 'Voucher', TicketPercent]].map(([to, l, I]) => (
        <NavLink key={to} to={to} end={to === '/owner'} className={({ isActive }) => `flex flex-col items-center gap-1 py-1.5 text-xs ${isActive ? 'font-bold' : 'text-white/75'}`}>
          <span className="relative"><I size={21} />{to === '/owner/talk' && chats > 0 && <span className="absolute -right-3 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-marigold px-1 text-xs font-bold text-mauve-ink">{chats}</span>}{to === '/owner/orders' && todo > 0 && <span className="absolute -right-3 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-dusty px-1 text-xs font-bold text-mauve-ink">{todo}</span>}</span>{l}
        </NavLink>
      ))}
    </nav>
  )
}
export const Page = ({ children, ...p }) => <div className="flex h-full flex-col"><div className="min-h-0 flex-1"><Screen {...p}>{children}</Screen></div><OwnerNav /></div>

export function OwnerHome() {
  const navigate = useNavigate()
  const orders = useOrders()
  const { user, logout, accounts } = useStore()
  const count = (t) => orders.filter((o) => ownerStatus(o) === t).length
  const sales = orders.filter(isSale)
  const sum = (l) => l.reduce((n, o) => n + o.total, 0)
  const today = sales.filter((o) => toISODate(o.createdAt) === todayISO())
  const sold = {}
  sales.forEach((o) => o.items.forEach((i) => { sold[i.view.name] = (sold[i.view.name] || 0) + i.qty }))
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const lowStems = STEM_LIST.filter((s) => stemsLeft(s.type, s.color) <= 10)
  const low = PRODUCTS.filter((p) => !p.hidden && stockOf(p) <= LOW)
  // Tunggu penjaga rute selesai, baru ke beranda pelanggan.
  const leave = () => { logout(); setTimeout(() => navigate('/home', { replace: true })) }
  return (
    <Page>
      <div className="bg-mauve px-5 pb-6 pt-6 text-white">
        <div className="flex items-start justify-between gap-3"><div><p className="text-sm text-white/80">Toko BLOOMÉ</p><h1 className="font-display text-3xl">Halo, {user.name}</h1></div><button onClick={leave} aria-label="Keluar" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"><LogOut size={20} /></button></div>
        <dl className="mt-6 grid grid-cols-2 gap-4"><div><dt className="text-sm text-white/80">Penjualan hari ini</dt><dd className="mt-1 text-2xl font-bold">{rupiah(sum(today))}</dd></div><div><dt className="text-sm text-white/80">Total penjualan</dt><dd className="mt-1 text-2xl font-bold">{rupiah(sum(sales))}</dd></div></dl>
        <p className="mt-2 text-sm text-white/80">{today.length} pesanan hari ini, {sales.length} seluruhnya (simulasi)</p>
      </div>
      <div className="space-y-6 px-5 py-6">
        <section><h2 className="font-display text-xl">Yang perlu dikerjakan</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">{TABS.filter(([t]) => ['new', 'photo', 'pack', 'request', 'proof', 'unpaid'].includes(t)).map(([t, l]) => <Link key={t} to={`/owner/orders?tab=${t}`} className="rounded-3xl bg-white p-4"><b className="block font-display text-3xl">{count(t)}</b><span className="text-sm">{l}</span></Link>)}</div>
        </section>
        <section><h2 className="font-display text-xl">Stok menipis</h2>
          {lowStems.length > 0 && <Link to="/owner/products?view=stems" className="mt-2 flex min-h-12 items-center justify-between rounded-2xl bg-marigold px-4 text-sm"><span>Tangkai: {lowStems.map((s) => s.name).slice(0, 3).join(', ')}</span><b>{lowStems.length} menipis</b></Link>}
          {low.length ? <ul className="mt-2 divide-y divide-line">{low.slice(0, 6).map((p) => <li key={p.id}><Link to={`/owner/products?edit=${p.id}`} className="flex min-h-12 items-center justify-between text-sm"><span>{p.name}</span><b>{stockOf(p) ? `${stockOf(p)} tersisa` : 'Habis'}</b></Link></li>)}</ul> : !lowStems.length && <p className="mt-1 text-sm text-mauve-soft">Semua stok aman.</p>}
        </section>
        <section><h2 className="font-display text-xl">Paling laku</h2>
          {top.length ? <ol className="mt-2 divide-y divide-line text-sm">{top.map(([n, q]) => <li key={n} className="flex min-h-11 items-center justify-between"><span>{n}</span><b>{q} terjual</b></li>)}</ol> : <p className="mt-1 text-sm text-mauve-soft">Belum ada penjualan.</p>}
        </section>
        {accounts[user.email]?.demo && <DemoButtons only="customer" />}
        <Button full variant="secondary" onClick={leave}>Keluar dan lihat toko sebagai pelanggan</Button>
      </div>
    </Page>
  )
}

function OwnerActions({ o }) {
  const { ownerUpdate } = useStore.getState()
  const [sheet, setSheet] = useState('')
  const courier = o.courier || COURIERS[0].name // pesanan lama belum punya pilihan kurir
  const [reason, setReason] = useState('Stok habis')
  const st = ownerStatus(o)
  const { showToast } = useStore.getState()
  const upload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { ownerUpdate(o.email, o.id, 'proof', await shrink(file)) } catch { showToast('Foto tidak bisa dibaca. Pakai JPG atau PNG.') }
  }
  const main = (l, f) => <Button size="sm" variant="dark" className="!h-11" onClick={f}>{l}</Button>
  const alt = (l, f) => <Button size="sm" variant="secondary" className="!h-11" onClick={f}>{l}</Button>
  return (
    <>
      <div className="flex flex-wrap justify-end gap-2">
        {st === 'new' && <>{alt('Tolak', () => setSheet('reject'))}{main('Kemas pesanan', () => ownerUpdate(o.email, o.id, 'pack'))}</>}
        {st === 'photo' && <label className="grid h-11 cursor-pointer place-items-center rounded-full bg-berry px-4 text-sm font-medium text-white focus-within:outline-2 focus-within:outline-mauve">{o.proof ? 'Unggah foto revisi' : 'Unggah foto buket'}<input type="file" accept="image/*" onChange={upload} className="sr-only" /></label>}
        {st === 'proof' && <span className="text-sm text-mauve-soft">Menunggu persetujuan pelanggan</span>}
        {st === 'pack' && main('Kirim pesanan', () => setSheet('ship'))}
        {st === 'request' && <>{alt('Tolak pembatalan', () => ownerUpdate(o.email, o.id, 'keep'))}{main('Setujui', () => ownerUpdate(o.email, o.id, 'cancel', o.cancelRequest))}</>}
        {st === 'shipped' && <span className="text-sm text-mauve-soft">Menunggu pelanggan menerima</span>}
      </div>
      <Modal open={sheet === 'ship'} title="Serahkan ke kurir?" onClose={() => setSheet('')}
        actions={<><Button variant="secondary" className="flex-1" onClick={() => setSheet('')}>Belum</Button><Button className="flex-1" onClick={() => { ownerUpdate(o.email, o.id, 'ship', courier); setSheet('') }}>Kirim</Button></>}>
        Pelanggan memilih <b className="text-mauve">{courier}</b> dengan ongkir {rupiah(o.shipping)}. Resi dibuat otomatis (simulasi).
      </Modal>
      <BottomSheet open={sheet === 'reject'} title="Tolak pesanan" onClose={() => setSheet('')} footer={<Button full variant="dark" onClick={() => { ownerUpdate(o.email, o.id, 'cancel', `Dibatalkan toko: ${reason}`); setSheet('') }}>Tolak pesanan</Button>}>
        {['Stok habis', 'Alamat di luar jangkauan', 'Toko sedang libur'].map((r) => <label key={r} className="flex min-h-12 items-center gap-3"><input type="radio" name="reject" checked={reason === r} onChange={() => setReason(r)} className="h-5 w-5 accent-[#5B454B]" />{r}</label>)}
      </BottomSheet>
    </>
  )
}

export function OwnerOrders() {
  const orders = useOrders()
  const [params, setParams] = useSearchParams()
  const count = (t) => orders.filter((o) => ownerStatus(o) === t).length
  const tab = LABEL[params.get('tab')] ? params.get('tab') : 'new'
  const list = orders.filter((o) => ownerStatus(o) === tab)
  return (
    <Page header={<Header title="Pesanan masuk" back={false} right={<SimBadge />} />}>
      <div className="no-scrollbar sticky top-0 z-10 flex overflow-x-auto bg-ivory px-3" role="tablist">
        {TABS.map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setParams({ tab: t }, { replace: true })} className={`h-12 shrink-0 border-b-2 px-3 text-sm ${tab === t ? 'border-mauve font-bold' : 'border-line text-mauve-soft'}`}>{l}{count(t) > 0 && ` (${count(t)})`}</button>)}
      </div>
      {list.length ? (
        <ul className="space-y-3 px-5 py-4">
          {list.map((o) => (
            <li key={o.id} className="rounded-3xl bg-white p-4 text-sm">
              <Link to={`/owner/order/${o.id}`} className="block">
                <p className="flex justify-between gap-2"><b>{o.customer}</b><span className="text-mauve-soft">{o.id}</span></p>
                <div className="my-3 flex gap-3"><div className="h-16 w-14 shrink-0"><ItemArt item={o.items[0].view} width={200} className="h-full w-full" /></div><div className="min-w-0"><p>{o.items.map((i) => `${i.view.name} x${i.qty}`).join(', ')}</p><p className="mt-1 text-mauve-soft">{o.courier || COURIERS[0].name}, {formatDate(o.deliveryDate, { day: 'numeric', month: 'short' })}, {o.slot}</p><b>{rupiah(o.total)}</b></div></div>
                {tab === 'photo' && o.proof?.note && <p className="mb-3 rounded-2xl bg-blush p-3"><b>Minta revisi:</b> {o.proof.note}</p>}
                {o.cancelRequest && tab === 'request' && <p className="mb-3">Alasan: {o.cancelRequest}</p>}
              </Link>
              <OwnerActions o={o} />
            </li>
          ))}
        </ul>
      ) : <EmptyState icon={ClipboardList} title="Tidak ada pesanan" desc={`Belum ada pesanan di ${LABEL[tab]}.`} />}
    </Page>
  )
}

export function OwnerOrder() {
  const { id } = useParams()
  const o = useOrders().find((x) => x.id === id)
  if (!o) return <Page header={<Header title="Pesanan" backTo="/owner/orders" />}><EmptyState icon={ClipboardList} title="Pesanan tidak ditemukan" /></Page>
  const st = ownerStatus(o)
  return (
    <Page header={<Header title={o.id} subtitle={LABEL[st]} backTo={`/owner/orders?tab=${st}`} />} footer={['new', 'photo', 'proof', 'pack', 'request', 'shipped'].includes(st) ? <OwnerActions o={o} /> : undefined}>
      <div className="space-y-3 px-5 pb-6 text-sm">
        <section className="rounded-3xl bg-white p-4"><b>{o.customer}</b><p className="text-mauve-soft">{o.email}</p><p className="mt-3">Kirim ke <b>{o.address?.recipient}</b> · {o.address?.phone}</p><p className="text-mauve-soft">{o.address?.address}</p>{o.address?.note && <p>Catatan: {o.address.note}</p>}<p className="mt-2">{formatDate(o.deliveryDate)}, {o.slot}</p>{o.courier && <p className="mt-2">Kurir pilihan pelanggan: <b>{o.courier}</b>{o.resi && ` · resi ${o.resi}`}</p>}</section>
        <section className="space-y-4 rounded-3xl bg-white p-4"><h2 className="font-display text-xl">Yang disiapkan</h2>
          {o.items.map((i) => <div key={i.key} className="flex gap-3"><div className="h-20 w-16 shrink-0"><ItemArt item={i.view} width={200} className="h-full w-full" /></div><div><b>{i.view.name} x{i.qty}</b><p className="text-mauve-soft">{i.view.sub}</p>{i.custom && <p>{[WRAP_BY_ID[i.custom.wrappingId]?.name, ...i.custom.fillers.map((f) => FILLER_BY_ID[f].name)].join(', ')}</p>}</div></div>)}
          {o.items.filter((i) => i.custom).map((i) => <figure key={i.key}><div className="h-80 w-full"><ItemArt item={i.view} className="h-full w-full" /></div><figcaption className="mt-2 text-center"><b>Ikuti susunan pelanggan ini.</b> Kiri di gambar = kiri dari depan buket.</figcaption></figure>)}
          {o.message && <p>Pesan pelanggan: <b>{o.message}</b></p>}
        </section>
        {o.proof && <section className="overflow-hidden rounded-3xl bg-white"><img src={o.proof.photo} alt="Foto buket yang dikirim ke pelanggan" className="max-h-80 w-full object-cover" /><p className="p-4"><b>{{ wait: 'Menunggu persetujuan', revise: 'Perlu direvisi', ok: 'Disetujui pelanggan' }[proofState(o)]}</b>{o.proof.note && proofState(o) === 'revise' && `: ${o.proof.note}`}</p></section>}
        {o.card && <GreetingCard card={o.card} />}{o.items.map((i) => i.custom?.card && <GreetingCard key={i.key} card={i.custom.card} />)}
        {!o.cancelled && st !== 'unpaid' && giftsOf(o).map((g) => <GiftQR key={g.key} gift={g} owner />)}
        <dl className="space-y-2 rounded-3xl bg-white p-4">{[['Pembayaran', [PAYMENT_METHODS.find((m) => m.id === o.payment)?.name, o.provider].filter(Boolean).join(' · ')], ['Dibuat', formatDateTime(o.createdAt)], ['Total', rupiah(o.total)], st === 'cancelled' && ['Alasan batal', cancelReason(o)], o.rating && ['Penilaian', `${o.rating}/5`]].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt>{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
      </div>
    </Page>
  )
}

function ProductForm({ p, onClose }) {
  const { saveProduct, showToast } = useStore.getState()
  const [f, setF] = useState(p ? { name: p.name, price: String(p.price), stock: stockOf(p), hidden: !!p.hidden, description: p.description, photo: p.photo } : { name: '', price: '', stock: 10, hidden: false, description: '', dept: 'flowers', sub: 'birthday', photo: '' })
  const [er, setEr] = useState({})
  const original = p && originalPhoto(p.id)
  const set = (k, v) => { setF({ ...f, [k]: v }); setEr({ ...er, [k]: undefined }) }
  const upload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { const v = await shrink(file); setF((x) => ({ ...x, photo: v })); setEr((x) => ({ ...x, photo: undefined })) } catch { setEr((x) => ({ ...x, photo: 'Foto tidak bisa dibaca. Pakai JPG atau PNG.' })) }
  }
  const save = () => {
    const x = {}
    const price = Number(f.price.replace(/\D/g, ''))
    if (!f.name.trim()) x.name = 'Nama wajib diisi'
    if (price < 1000 || price > 10000000) x.price = 'Antara Rp1.000 dan Rp10.000.000'
    if (!p && !f.photo) x.photo = 'Pilih foto produk'
    if (!p && !f.description.trim()) x.description = 'Tulis deskripsi singkat'
    setEr(x)
    if (Object.keys(x).length) return
    try { saveProduct(p?.id, { ...f, name: f.name.trim(), description: f.description.trim(), price }) } catch { return showToast('Penyimpanan penuh. Coba foto lebih kecil.') }
    showToast('Produk disimpan')
    onClose()
  }
  return (
    <BottomSheet open title={p ? 'Ubah produk' : 'Produk baru'} onClose={onClose} footer={<Button full onClick={save}>Simpan</Button>}>
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-4">
          {f.photo || original ? <img src={f.photo || unsplash(original, 300)} alt="Foto produk" className="h-32 w-28 shrink-0 rounded-2xl object-cover" /> : <span className="grid h-32 w-28 shrink-0 place-items-center rounded-2xl bg-blush text-sm">Belum ada</span>}
          <div className="text-sm">
            <label className="grid min-h-11 cursor-pointer place-items-center rounded-full bg-berry px-5 font-medium text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-mauve">{f.photo || original ? 'Ganti foto' : 'Pilih foto'}<input type="file" accept="image/*" onChange={upload} className="sr-only" /></label>
            {p && f.photo && original && f.photo !== original && <button onClick={() => set('photo', undefined)} className="mt-1 h-11 w-full font-medium underline underline-offset-4">Pakai foto awal</button>}
            {er.photo && <p role="alert" className="mt-1 text-[#B03A4E]">{er.photo}</p>}
          </div>
        </div>
        <Field label="Nama produk" error={er.name}><input className={inputCls} maxLength={50} value={f.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field label="Harga (Rp)" error={er.price}><input className={inputCls} inputMode="numeric" value={f.price} onChange={(e) => set('price', e.target.value.replace(/\D/g, '').slice(0, 8))} /></Field>
        {!p && <><Field label="Departemen"><select className={inputCls} value={f.dept} onChange={(e) => setF({ ...f, dept: e.target.value, sub: DEPT_BY_ID[e.target.value].subs[0][0] })}>{DEPTS.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</select></Field>
          <Field label="Kategori"><select className={inputCls} value={f.sub} onChange={(e) => set('sub', e.target.value)}>{DEPT_BY_ID[f.dept].subs.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select></Field></>}
        <Field label="Deskripsi" error={er.description}><textarea className={`${inputCls} min-h-24 resize-none`} maxLength={200} value={f.description} onChange={(e) => set('description', e.target.value)} /></Field>
        <div className="flex items-center justify-between"><span className="font-medium">Stok</span><QuantitySelector value={f.stock} min={0} max={999} onChange={(v) => set('stock', v)} /></div>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={!f.hidden} onChange={(e) => set('hidden', !e.target.checked)} className="h-5 w-5 accent-[#5B454B]" />Tampilkan di toko</label>
      </div>
    </BottomSheet>
  )
}

function Stems() {
  const { setStems } = useStore.getState()
  return (
    <div className="px-5 pb-6">
      <p className="text-sm text-mauve-soft">Stok tangkai untuk Rangkai. Berkurang otomatis saat pesanan dibuat.</p>
      <ul className="mt-2 divide-y divide-line">
        {STEM_LIST.map((s) => {
          const n = stemsLeft(s.type, s.color)
          return <li key={s.key} className="flex items-center gap-3 py-2.5 text-sm"><FlowerPhoto typeId={s.type} colorId={s.color} className="h-12 w-12 shrink-0 rounded-xl" /><span className="flex-1"><b>{s.name}</b>{n === 0 ? <><br />Habis</> : n <= 10 && <><br />Menipis</>}</span><button onClick={() => setStems(s.key, n - 1)} disabled={!n} aria-label={`Kurangi ${s.name}`} className="grid h-11 w-9 place-items-center text-xl disabled:opacity-30">−</button><input value={n} inputMode="numeric" aria-label={`Stok ${s.name}`} onChange={(e) => setStems(s.key, Number(e.target.value.replace(/\D/g, '').slice(0, 3)))} className="h-11 w-14 rounded-xl border border-line bg-white text-center font-bold" /><button onClick={() => setStems(s.key, n + 1)} aria-label={`Tambah ${s.name}`} className="grid h-11 w-9 place-items-center text-xl">+</button></li>
        })}
      </ul>
    </div>
  )
}

export function OwnerProducts() {
  useStore((s) => s.shop)
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('')
  const edit = params.get('edit')
  const view = params.get('view') === 'stems' ? 'stems' : ''
  const list = PRODUCTS.filter((p) => (!dept || p.dept === dept) && p.name.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Page header={<Header title="Produk" back={false} right={<Button size="sm" className="!h-11" onClick={() => setParams({ edit: 'new' })}><Plus size={17} /> Tambah</Button>} />}>
      <div className="grid grid-cols-2 gap-2 px-5 pb-3">{[['', 'Produk'], ['stems', 'Bunga DIY']].map(([v, l]) => <Chip key={v} className="justify-center" active={view === v} onClick={() => setParams(v ? { view: v } : {}, { replace: true })}>{l}</Chip>)}</div>
      {view === 'stems' ? <Stems /> : <div className="px-5 pb-6">
        <label className="flex h-12 items-center gap-3 rounded-full bg-white px-4"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk" aria-label="Cari produk" className="min-w-0 flex-1 bg-transparent focus:outline-none" /></label>
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5"><Chip active={!dept} onClick={() => setDept('')}>Semua</Chip>{DEPTS.map((d) => <Chip key={d.id} active={dept === d.id} onClick={() => setDept(d.id)}>{d.name}</Chip>)}</div>
        <p className="mt-3 text-sm text-mauve-soft">{list.length} produk</p>
        <ul className="divide-y divide-line">{list.map((p) => <li key={p.id}><button onClick={() => setParams({ edit: p.id })} className="flex w-full items-center gap-3 py-3 text-left text-sm"><ItemArt item={p} width={200} className="h-16 w-14 shrink-0" /><span className="min-w-0 flex-1"><b className="block truncate">{p.name}</b>{rupiah(p.price)}</span><span className="text-right">{p.hidden ? 'Disembunyikan' : stockOf(p) ? `Stok ${stockOf(p)}` : <b>Habis</b>}<b className="mt-1 flex items-center justify-end gap-1 text-berry"><Pencil size={14} /> Ubah</b></span></button></li>)}</ul>
      </div>}
      {(edit === 'new' || PRODUCT_BY_ID[edit]) && <ProductForm key={edit} p={PRODUCT_BY_ID[edit]} onClose={() => setParams({}, { replace: true })} />}
    </Page>
  )
}

export function OwnerVouchers() {
  const vouchers = useStore((s) => s.shop.vouchers)
  const { saveVoucher, showToast } = useStore.getState()
  const [f, setF] = useState(null)
  const [er, setEr] = useState('')
  const [del, setDel] = useState(null)
  const save = () => {
    const code = f.code.trim().toUpperCase()
    const value = Number(f.value)
    const max = Number(f.max)
    if (!/^[A-Z0-9]{4,15}$/.test(code)) return setEr('Kode 4–15 huruf atau angka')
    if (vouchers.some((v) => v.code === code)) return setEr('Kode sudah dipakai')
    if (!(value >= 1 && value <= 90)) return setEr('Diskon 1–90 persen')
    if (!(max >= 1000)) return setEr('Maksimal diskon minimal Rp1.000')
    saveVoucher(code, { code, type: 'percent', value, max, label: `Diskon ${value}% (maks. ${rupiah(max)})`, active: true })
    showToast('Voucher dibuat')
    setF(null)
  }
  return (
    <Page header={<Header title="Voucher" back={false} right={<Button size="sm" className="!h-11" onClick={() => { setEr(''); setF({ code: '', value: '10', max: '20000' }) }}><Plus size={17} /> Tambah</Button>} />}>
      <ul className="space-y-3 px-5 pb-6">{vouchers.map((v) => <li key={v.code} className="rounded-3xl bg-white p-4 text-sm"><label className="flex min-h-11 items-center gap-3"><span className="flex-1"><b>{v.code}</b><br />{v.label}</span><input type="checkbox" checked={v.active} onChange={(e) => saveVoucher(v.code, { ...v, active: e.target.checked })} aria-label={`Aktifkan ${v.code}`} className="h-6 w-6 accent-[#5B454B]" /></label><button onClick={() => setDel(v)} className="h-11 font-medium underline underline-offset-4">Hapus</button></li>)}{!vouchers.length && <li className="text-sm text-mauve-soft">Belum ada voucher.</li>}</ul>
      <BottomSheet open={!!f} title="Voucher baru" onClose={() => setF(null)} footer={<Button full onClick={save}>Simpan</Button>}>
        {f && <div className="space-y-4 pt-2">{[['code', 'Kode', 'text'], ['value', 'Diskon (%)', 'numeric'], ['max', 'Maksimal diskon (Rp)', 'numeric']].map(([k, l, m]) => <Field key={k} label={l}><input className={`${inputCls} ${k === 'code' ? 'uppercase' : ''}`} inputMode={m} value={f[k]} onChange={(e) => { setEr(''); setF({ ...f, [k]: m === 'numeric' ? e.target.value.replace(/\D/g, '') : e.target.value }) }} /></Field>)}{er && <p role="alert" className="text-sm text-[#8F2439]">{er}</p>}</div>}
      </BottomSheet>
      <Modal open={!!del} title="Hapus voucher?" onClose={() => setDel(null)} actions={<><Button variant="secondary" className="flex-1" onClick={() => setDel(null)}>Batal</Button><Button variant="dark" className="flex-1" onClick={() => { saveVoucher(del.code, null); setDel(null) }}>Hapus</Button></>}>{del?.code} tidak bisa dipakai lagi.</Modal>
    </Page>
  )
}
