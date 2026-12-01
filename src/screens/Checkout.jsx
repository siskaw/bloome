import { useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, MapPin, MessageSquareHeart, Plus, TicketPercent, Trash2, Wallet } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, Chip, Field, Modal, SimBadge, inputCls } from '../components/ui'
import ItemArt from '../components/ItemArt'
import { itemView } from './Cart'
import { isSelected, useStore } from '../store'
import { COURIER_BY_ID, COURIERS, PAYMENT_METHODS, PRODUCT_BY_ID, PROVIDERS, stemShortage, stemsLeft, stockOf, TIME_SLOTS, VOUCHERS } from '../data/catalog'
import { cartItemPrice, checkoutTotals } from '../lib/pricing'
import { addDays, formatDate, rupiah, toISODate, todayISO } from '../lib/format'

// Beli Sekarang hanya memuat satu item dan tidak menyentuh keranjang.
function useCheckout() {
  const { cart, addresses, orderCard, checkout, setCheckout } = useStore()
  const f = { ...checkout, voucher: Object.hasOwn(VOUCHERS, checkout.voucher || '') ? checkout.voucher : '' }
  const items = f.buyNow ? [f.buyNow] : cart.filter(isSelected)
  const payment = f.payment || 'va'
  const list = PROVIDERS[payment]
  const tomorrow = toISODate(addDays(new Date(), 1))
  const courier = COURIER_BY_ID[f.courier] || COURIERS[0]
  const date = courier.sameDay ? todayISO() : f.date >= tomorrow ? f.date : tomorrow
  return {
    f, setCheckout, items, orderCard, addresses, payment, courier, date, tomorrow,
    address: addresses.find((a) => a.id === f.addrId) || addresses.find((a) => a.primary) || addresses[0],
    provider: list?.includes(f.provider) ? f.provider : list?.[0],
    slot: f.slot || TIME_SLOTS[1],
    t: checkoutTotals({ cart: items, orderCard, courier, voucherCode: f.voucher }),
  }
}

const Row = ({ icon: Icon, title, value, onClick, error }) => (
  <button onClick={onClick} className={`flex min-h-16 w-full items-center gap-3 rounded-3xl bg-white px-4 py-3 text-left text-sm ${error ? 'ring-2 ring-[#B03A4E]' : ''}`}>
    <Icon size={19} className="shrink-0 text-sage-dark" /><span className="min-w-0 flex-1"><b className="block">{title}</b><span className="block text-mauve-soft">{value}</span></span><ChevronRight size={18} />
  </button>
)

export default function Checkout() {
  const navigate = useNavigate()
  const { f, setCheckout, items, orderCard, address, payment, provider, courier, date, tomorrow, slot, t } = useCheckout()
  const { placeOrder, showToast } = useStore.getState()
  const [missing, setMissing] = useState(false)
  const placed = useRef(false)
  if (!items.length) return placed.current ? null : <Navigate to="/cart" replace />

  const order = () => {
    if (!address) {
      setMissing(true)
      showToast('Isi alamat pengiriman dulu')
      return navigate('/checkout/address')
    }
    const short = items.map((i) => ({ i, p: PRODUCT_BY_ID[i.productId] })).find(({ i, p }) => p && (p.hidden || stockOf(p) < i.qty))
    const stem = stemShortage(items)
    if (stem) return showToast(`Stok ${stem.name} tinggal ${stemsLeft(stem.type, stem.color)} tangkai`)
    if (short) return showToast(`${short.p.name}: ${short.p.hidden || !stockOf(short.p) ? 'sudah habis' : `stok tinggal ${stockOf(short.p)}`}`)
    placed.current = true
    const id = placeOrder({
      items: items.map((i) => ({ ...i, unitPrice: cartItemPrice(i), view: itemView(i) })),
      ...t, voucher: f.voucher || '', courier: courier.name, address, deliveryDate: date, slot, payment, provider, card: orderCard, message: f.message?.trim(),
    })
    navigate(`/order/${id}/${payment === 'cod' ? 'confirmed' : 'pay'}`, { replace: true })
  }

  return (
    <Screen header={<Header title="Checkout" right={<SimBadge />} />}
      footer={<div className="flex items-center gap-4"><div><p className="text-xs text-mauve-soft">Total pembayaran</p><p className="text-sm font-bold tabular-nums">{rupiah(t.total)}</p></div><Button className="flex-1" onClick={order}>Buat Pesanan</Button></div>}>
      <div className="space-y-3 px-5 pb-6">
        <Row icon={MapPin} title={address ? `${address.recipient} · ${address.phone}` : 'Tambah alamat pengiriman'} value={address?.address || 'Wajib diisi'} error={missing && !address} onClick={() => navigate('/checkout/address')} />

        <section className="rounded-3xl bg-white p-4 text-sm">
          <ul className="space-y-3">
            {items.map((i) => {
              const v = itemView(i)
              return <li key={i.key} className="flex gap-3"><div className="h-20 w-16 shrink-0"><ItemArt item={v} width={200} className="h-full w-full" /></div><div className="min-w-0 flex-1"><p className="truncate font-medium">{v.name}</p><p className="line-clamp-2 text-xs text-mauve-soft">{v.sub}</p><p className="mt-1 flex justify-between"><b className="tabular-nums">{rupiah(cartItemPrice(i))}</b><span>x{i.qty}</span></p></div></li>
            })}
          </ul>
          <label className="mt-4 flex items-center gap-3 border-t border-line pt-3"><span className="shrink-0">Pesan</span><input value={f.message || ''} maxLength={100} onChange={(e) => setCheckout({ message: e.target.value })} placeholder="Tinggalkan pesan untuk toko" className="h-10 min-w-0 flex-1 bg-transparent text-right focus:outline-none" /></label>
        </section>

        <section className="rounded-3xl bg-white p-4 text-sm" aria-label="Opsi pengiriman">
          <b>Opsi pengiriman</b>
          <div className="mt-3 space-y-2">
            {COURIERS.map((c) => (
              <label key={c.id} className={`flex min-h-14 items-center gap-3 rounded-2xl border px-3 ${courier.id === c.id ? 'border-berry bg-blush/40' : 'border-line'}`}><input type="radio" name="ship" checked={courier.id === c.id} onChange={() => setCheckout({ courier: c.id })} className="h-5 w-5 accent-[#BE1E56]" /><span className="flex-1"><b>{c.name}</b><br /><span className="text-mauve-soft">{c.desc}</span></span><b>{rupiah(c.fee)}</b></label>
            ))}
          </div>
          {!courier.sameDay && <input type="date" aria-label="Tanggal kirim" className={`${inputCls} mt-3`} value={date} min={tomorrow} onChange={(e) => e.target.value >= tomorrow && setCheckout({ date: e.target.value })} />}
          <div className="mt-3 flex flex-wrap gap-2">{TIME_SLOTS.map((s) => <Chip key={s} active={slot === s} onClick={() => setCheckout({ slot: s })}>{s}</Chip>)}</div>
        </section>

        <Row icon={MessageSquareHeart} title="Surat ucapan" value={orderCard ? `Untuk ${orderCard.to || 'penerima'}` : 'Tambahkan pesan personal'} onClick={() => navigate('/notes?mode=order')} />
        <Row icon={TicketPercent} title="Voucher BLOOMÉ" value={f.voucher ? `${f.voucher} · hemat ${rupiah(t.discount)}` : 'Pilih atau masukkan kode'} onClick={() => navigate('/checkout/voucher')} />
        <Row icon={Wallet} title="Metode pembayaran" value={`${PAYMENT_METHODS.find((m) => m.id === payment).name}${provider ? ` · ${provider}` : ''}`} onClick={() => navigate('/checkout/payment')} />

        <section className="rounded-3xl bg-white p-4 text-sm">
          <b>Rincian pembayaran</b>
          <dl className="mt-3 space-y-1.5">
            {[['Subtotal produk', rupiah(t.subtotal)], t.cardFee > 0 && ['Surat ucapan', rupiah(t.cardFee)], ['Ongkos kirim', rupiah(t.shipping)], t.discount > 0 && [`Voucher ${f.voucher}`, `−${rupiah(t.discount)}`]].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between"><dt>{k}</dt><dd className="tabular-nums">{v}</dd></div>)}
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{rupiah(t.total)}</dd></div>
          </dl>
        </section>
        <p className="px-1 text-xs text-mauve-soft">Prototype. Pembayaran belum diproses sungguhan.</p>
      </div>
    </Screen>
  )
}

const blank = { recipient: '', phone: '', address: '', note: '', label: 'Rumah', primary: false }
export function AddressPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const picking = params.get('mode') !== 'manage'
  const { addresses, address, f, setCheckout } = useCheckout()
  const { saveAddress, removeAddress } = useStore.getState()
  const [form, setForm] = useState(addresses.length ? null : { ...blank, ...(f.addr || {}) })
  const [errors, setErrors] = useState({})
  const [del, setDel] = useState(null)
  const choose = (id) => { setCheckout({ addrId: id }); navigate(-1) }
  const save = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.recipient.trim()) er.recipient = 'Nama penerima wajib diisi'
    if (!/^0\d{8,13}$/.test(form.phone.replace(/[\s-]/g, ''))) er.phone = 'Contoh: 081234567890'
    if (form.address.trim().length < 10) er.address = 'Alamat terlalu singkat'
    setErrors(er)
    if (Object.keys(er).length) return
    const id = saveAddress(form)
    if (picking) choose(id)
    else setForm(null)
  }
  const set = (k) => (e) => { setErrors({ ...errors, [k]: undefined }); setForm({ ...form, [k]: e.target.value }) }
  const label = { recipient: ['Nama penerima', 'Nama lengkap'], phone: ['No. HP', '081234567890'], note: ['Catatan kurir (opsional)', 'Mis. titip di resepsionis'] }
  const input = (k, extra) => <Field label={label[k][0]} error={errors[k]}><input className={inputCls} value={form[k] || ''} onChange={set(k)} placeholder={label[k][1]} {...extra} /></Field>
  return (
    <Screen header={<Header title={form ? (form.id ? 'Ubah alamat' : 'Alamat baru') : 'Alamat saya'} />}
      footer={form ? <Button full type="submit" form="addr">Simpan alamat</Button> : <Button full variant="secondary" onClick={() => setForm({ ...blank })}><Plus size={18} /> Tambah alamat</Button>}>
      <div className="px-5 pb-6">
        {form ? (
          <form id="addr" onSubmit={save} noValidate className="space-y-4">
            {input('recipient')}{input('phone', { inputMode: 'tel' })}
            <Field label="Alamat lengkap" error={errors.address}><textarea className={`${inputCls} min-h-24 resize-none`} value={form.address} onChange={set('address')} placeholder="Jalan, nomor, kecamatan, kota" /></Field>
            {input('note')}
            <div><p className="mb-2 text-sm font-medium">Tandai sebagai</p><div className="flex gap-2">{['Rumah', 'Kantor', 'Lainnya'].map((l) => <Chip key={l} type="button" active={(form.label || 'Rumah') === l} onClick={() => setForm({ ...form, label: l })}>{l}</Chip>)}</div></div>
            <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-[#BE1E56]" checked={!!form.primary || !addresses.length} disabled={!addresses.length || (form.id && addresses.find((a) => a.id === form.id)?.primary)} onChange={(e) => setForm({ ...form, primary: e.target.checked })} />Jadikan alamat utama</label>
            <p className="text-xs text-mauve-soft">Gunakan data contoh. Alamat hanya tersimpan di browser ini.</p>
            {addresses.length > 0 && <Button full type="button" variant="ghost" onClick={() => { setForm(null); setErrors({}) }}>Batal</Button>}
          </form>
        ) : (
          <ul className="space-y-3">
            {addresses.map((a) => (
              <li key={a.id} className="rounded-3xl bg-white p-4 text-sm">
                <label className="flex gap-3">{picking && <input type="radio" name="addr" checked={address?.id === a.id} onChange={() => choose(a.id)} onClick={() => address?.id === a.id && choose(a.id)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#5B454B]" />}<span className="min-w-0 flex-1"><b>{a.recipient}</b> · {a.phone}<span className="block break-words text-mauve-soft">{a.address}</span>{a.note && <span className="block text-xs text-mauve-soft">Catatan: {a.note}</span>}<span className="mt-2 flex gap-1.5 text-xs">{a.primary && <span className="rounded-full bg-blush px-2.5 py-0.5 text-berry">Utama</span>}<span className="rounded-full bg-ivory px-2.5 py-0.5">{a.label || 'Rumah'}</span></span></span></label>
                <div className="mt-1 flex justify-end">{!a.primary && <button onClick={() => saveAddress({ ...a, primary: true })} className="h-11 px-3 font-medium text-berry">Jadikan utama</button>}<button onClick={() => setForm({ ...blank, ...a })} className="h-11 px-3 font-medium underline underline-offset-4">Ubah</button><button onClick={() => setDel(a)} aria-label={`Hapus alamat ${a.recipient}`} className="grid h-11 w-11 place-items-center"><Trash2 size={17} /></button></div>
              </li>
            ))}
            {!addresses.length && <p className="text-sm text-mauve-soft">Belum ada alamat.</p>}
          </ul>
        )}
      </div>
      <Modal open={!!del} title="Hapus alamat?" onClose={() => setDel(null)} actions={<><Button variant="secondary" className="flex-1" onClick={() => setDel(null)}>Batal</Button><Button className="flex-1" onClick={() => { removeAddress(del.id); setDel(null) }}>Hapus</Button></>}>{del?.address}</Modal>
    </Screen>
  )
}

export function VoucherPage() {
  const navigate = useNavigate()
  const { f, items, orderCard, courier, setCheckout } = useCheckout()
  const [code, setCode] = useState('')
  const [pick, setPick] = useState(f.voucher || '')
  const [msg, setMsg] = useState('')
  const apply = (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (!Object.hasOwn(VOUCHERS, c)) return setMsg(c ? 'Kode voucher tidak ditemukan' : 'Masukkan kode voucher')
    setPick(c)
    setMsg('Voucher dipilih')
  }
  const save = (voucher) => checkoutTotals({ cart: items, orderCard, courier, voucherCode: voucher }).discount
  return (
    <Screen header={<Header title="Pilih voucher" />} footer={<div className="flex items-center gap-4"><p className="text-sm">Hemat<br /><b className="text-sm">{rupiah(pick ? save(pick) : 0)}</b></p><Button className="flex-1" onClick={() => { setCheckout({ voucher: pick }); navigate(-1) }}>OK</Button></div>}>
      <div className="px-5 pb-6">
        <form onSubmit={apply} className="flex gap-2"><input value={code} onChange={(e) => { setCode(e.target.value); setMsg('') }} placeholder="Kode voucher" aria-label="Kode voucher" className={`${inputCls} uppercase placeholder:normal-case`} /><Button type="submit" variant="dark">Pakai</Button></form>
        <p role="status" className="min-h-7 px-1 pt-1 text-sm">{msg}</p>
        <div className="space-y-3">
          {Object.values(VOUCHERS).map((v) => (
            <button key={v.code} role="checkbox" aria-checked={pick === v.code} onClick={() => setPick(pick === v.code ? '' : v.code)} className={`flex w-full items-center gap-4 rounded-3xl border-2 p-4 text-left text-sm ${pick === v.code ? 'border-mauve bg-blush' : 'border-transparent bg-white'}`}>
              <TicketPercent size={28} className="text-sage-dark" /><span className="flex-1"><b>{v.code}</b><br />{v.label}</span><b>{pick === v.code ? 'Dipilih' : `−${rupiah(save(v.code))}`}</b>
            </button>
          ))}
        </div>
      </div>
    </Screen>
  )
}

export function PaymentPage() {
  const navigate = useNavigate()
  const { payment, provider, setCheckout } = useCheckout()
  const [p, setP] = useState(payment)
  const [b, setB] = useState(provider)
  return (
    <Screen header={<Header title="Metode pembayaran" />} footer={<Button full onClick={() => { setCheckout({ payment: p, provider: b }); navigate(-1) }}>Konfirmasi</Button>}>
      <div className="space-y-3 px-5 pb-6">
        {PAYMENT_METHODS.map((m) => (
          <section key={m.id} className="rounded-3xl bg-white p-4 text-sm">
            <label className="flex min-h-11 items-center gap-3"><input type="radio" name="pay" checked={p === m.id} onChange={() => { setP(m.id); setB(PROVIDERS[m.id]?.[0]) }} className="h-5 w-5 accent-[#5B454B]" /><span><b>{m.name}</b><br /><span className="text-mauve-soft">{m.desc}</span></span></label>
            {p === m.id && PROVIDERS[m.id] && <div className="mt-3 grid grid-cols-3 gap-2">{PROVIDERS[m.id].map((x) => <button key={x} aria-pressed={b === x} onClick={() => setB(x)} className={`min-h-12 rounded-2xl border px-1 font-bold ${b === x ? 'border-mauve bg-blush' : 'border-line'}`}>{x}</button>)}</div>}
          </section>
        ))}
      </div>
    </Screen>
  )
}
