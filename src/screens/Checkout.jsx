import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Check, MapPin, MessageSquareHeart, TicketPercent } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, Chip, Field, Modal, SimBadge, inputCls } from '../components/ui'
import GreetingCard from '../components/GreetingCard'
import { itemView } from './Cart'
import { useStore } from '../store'
import { PAYMENT_METHODS, TIME_SLOTS, VOUCHERS } from '../data/catalog'
import { cartItemPrice, checkoutTotals } from '../lib/pricing'
import { addDays, formatDate, rupiah, toISODate, todayISO } from '../lib/format'

const Section = ({ icon: Icon, title, children, right }) => (
  <section className="rounded-3xl border border-line bg-white p-4">
    <div className="mb-3 flex items-center gap-2">
      {Icon && <Icon size={18} className="text-sage-dark" />}
      <h2 className="flex-1 font-bold">{title}</h2>
      {right}
    </div>
    {children}
  </section>
)

const emptyAddress = { recipient: '', phone: '', address: '', note: '' }

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, addresses, orderCard, addAddress, placeOrder, setOrderCard } = useStore()
  const [addrId, setAddrId] = useState(addresses[0]?.id || 'new')
  const [addr, setAddr] = useState(emptyAddress)
  const [saveAddr, setSaveAddr] = useState(true)
  const [date, setDate] = useState(toISODate(addDays(new Date(), 1)))
  const [slot, setSlot] = useState(TIME_SLOTS[1])
  const [payment, setPayment] = useState('va')
  const [voucherInput, setVoucherInput] = useState('')
  const [voucher, setVoucher] = useState('')
  const [voucherMsg, setVoucherMsg] = useState('')
  const [errors, setErrors] = useState({})
  const [confirm, setConfirm] = useState(false)
  const placed = useRef(false)

  if (!cart.length) return placed.current ? null : <Navigate to="/cart" replace />

  const t = checkoutTotals({ cart, orderCard, deliveryDate: date, voucherCode: voucher })
  const chosen = addrId === 'new' ? addr : addresses.find((a) => a.id === addrId)

  const applyVoucher = () => {
    const code = voucherInput.trim().toUpperCase()
    if (VOUCHERS[code]) { setVoucher(code); setVoucherMsg(`Voucher ${code} dipakai: ${VOUCHERS[code].label}`) }
    else { setVoucher(''); setVoucherMsg('Kode voucher tidak ditemukan') }
  }

  const validate = () => {
    const e = {}
    if (addrId === 'new') {
      if (!addr.recipient.trim()) e.recipient = 'Nama penerima wajib diisi'
      if (!/^0\d{8,13}$/.test(addr.phone.replace(/[\s-]/g, ''))) e.phone = 'Nomor HP belum valid (contoh 0812xxxxxxx)'
      if (addr.address.trim().length < 10) e.address = 'Alamat terlalu singkat'
    }
    if (!date || date < todayISO()) e.date = 'Pilih tanggal hari ini atau setelahnya'
    setErrors(e)
    return !Object.keys(e).length
  }

  const pay = () => {
    placed.current = true
    if (addrId === 'new' && saveAddr) addAddress({ ...addr, label: 'Alamat' })
    const id = placeOrder({
      items: cart.map((i) => ({ ...i, unitPrice: cartItemPrice(i), view: itemView(i) })),
      ...t, voucher, address: chosen, deliveryDate: date, slot, payment, card: orderCard,
    })
    navigate(`/order/${id}/confirmed`, { replace: true })
  }

  const setA = (k) => (e) => setAddr({ ...addr, [k]: e.target.value })

  return (
    <Screen header={<Header title="Checkout" right={<SimBadge />} />}
      footer={
        <div className="flex items-center gap-4">
          <div><p className="text-xs text-mauve-soft">Total</p><p className="text-lg font-bold tabular-nums">{rupiah(t.total)}</p></div>
          <Button className="flex-1" onClick={() => validate() && setConfirm(true)}>Bayar sekarang</Button>
        </div>
      }>
      <div className="space-y-4 px-5 pb-6 pt-1">
        <Section icon={MapPin} title="Alamat pengiriman">
          {addresses.length > 0 && (
            <div className="mb-3 space-y-2">
              {addresses.map((a) => (
                <button key={a.id} onClick={() => setAddrId(a.id)} className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left text-sm ${addrId === a.id ? 'border-mauve' : 'border-line'}`}>
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${addrId === a.id ? 'border-mauve bg-mauve text-white' : 'border-line'}`}>{addrId === a.id && <Check size={12} />}</span>
                  <span><b className="font-medium">{a.recipient}</b> · {a.phone}<br /><span className="text-mauve-soft">{a.address}</span></span>
                </button>
              ))}
              <Chip active={addrId === 'new'} onClick={() => setAddrId('new')}>+ Alamat baru</Chip>
            </div>
          )}
          {addrId === 'new' && (
            <div className="space-y-3">
              <Field label="Nama penerima" error={errors.recipient}><input className={inputCls} value={addr.recipient} onChange={setA('recipient')} placeholder="Nama penerima" /></Field>
              <Field label="No. HP penerima" error={errors.phone} hint="Gunakan nomor dummy untuk demo"><input className={inputCls} inputMode="tel" value={addr.phone} onChange={setA('phone')} placeholder="0812xxxxxxxx" /></Field>
              <Field label="Alamat lengkap" error={errors.address}><textarea className={`${inputCls} min-h-20 resize-none`} value={addr.address} onChange={setA('address')} placeholder="Jalan, nomor, kecamatan, kota" /></Field>
              <Field label="Catatan untuk kurir (opsional)"><input className={inputCls} value={addr.note} onChange={setA('note')} placeholder="Mis. titip di resepsionis" /></Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} className="h-4 w-4 accent-[#5B454B]" /> Simpan alamat ini</label>
            </div>
          )}
        </Section>

        <Section title="Jadwal pengiriman">
          <Field label="Tanggal" error={errors.date} hint={t.sameDay ? 'Same-day delivery (ongkir Rp30.000)' : 'Pengiriman reguler (ongkir Rp15.000)'}>
            <input type="date" className={inputCls} value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <p className="mb-2 mt-3 text-sm font-medium">Waktu</p>
          <div className="flex flex-wrap gap-2">{TIME_SLOTS.map((s) => <Chip key={s} active={slot === s} onClick={() => setSlot(s)}>{s}</Chip>)}</div>
        </Section>

        <Section icon={MessageSquareHeart} title="Kartu ucapan" right={<button onClick={() => navigate('/notes?mode=order')} className="text-sm font-medium underline underline-offset-4">{orderCard ? 'Ubah' : 'Tambah'}</button>}>
          {orderCard ? (
            <>
              <GreetingCard card={orderCard} />
              <button onClick={() => setOrderCard(null)} className="mt-2 text-xs text-mauve-soft underline">Hapus kartu</button>
            </>
          ) : <p className="text-sm text-mauve-soft">Opsional. Tambahkan pesan personal lewat Bloom Notes.</p>}
        </Section>

        <Section title="Ringkasan pesanan">
          <ul className="space-y-2 text-sm">
            {cart.map((i) => (
              <li key={i.key} className="flex justify-between gap-3">
                <span>{itemView(i).name} <span className="text-mauve-soft">× {i.qty}</span></span>
                <span className="tabular-nums">{rupiah(cartItemPrice(i) * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            <div className="flex h-11 flex-1 items-center gap-2 rounded-full border border-line px-3 focus-within:border-dusty">
              <TicketPercent size={16} className="text-mauve-soft" />
              <input value={voucherInput} onChange={(e) => setVoucherInput(e.target.value)} placeholder="Kode voucher" className="min-w-0 flex-1 bg-transparent text-sm uppercase focus:outline-none" aria-label="Kode voucher" />
            </div>
            <Button size="sm" variant="secondary" className="!h-11" onClick={applyVoucher}>Pakai</Button>
          </div>
          <p className={`mt-1.5 text-xs ${voucher ? 'text-sage-dark' : voucherMsg ? 'text-[#B03A4E]' : 'text-mauve-soft'}`}>{voucherMsg || 'Coba: BLOOMFIRST atau ONGKIRFREE'}</p>
          <dl className="mt-4 space-y-1.5 border-t border-dashed border-line pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{rupiah(t.subtotal)}</dd></div>
            {t.cardFee > 0 && <div className="flex justify-between"><dt>Kartu ucapan</dt><dd className="tabular-nums">{rupiah(t.cardFee)}</dd></div>}
            <div className="flex justify-between"><dt>Ongkir {t.sameDay ? '(same-day)' : '(reguler)'}</dt><dd className="tabular-nums">{rupiah(t.shipping)}</dd></div>
            {t.discount > 0 && <div className="flex justify-between text-sage-dark"><dt>Diskon {voucher}</dt><dd className="tabular-nums">−{rupiah(t.discount)}</dd></div>}
            <div className="flex justify-between pt-1 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{rupiah(t.total)}</dd></div>
          </dl>
        </Section>

        <Section title="Metode pembayaran" right={<SimBadge />}>
          <div className="space-y-2" role="radiogroup" aria-label="Metode pembayaran">
            {PAYMENT_METHODS.map((m) => (
              <button key={m.id} role="radio" aria-checked={payment === m.id} onClick={() => setPayment(m.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left text-sm ${payment === m.id ? 'border-mauve' : 'border-line'}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full border ${payment === m.id ? 'border-mauve bg-mauve text-white' : 'border-line'}`}>{payment === m.id && <Check size={12} />}</span>
                <span><b className="font-medium">{m.name}</b><br /><span className="text-mauve-soft">{m.desc}</span></span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-mauve-soft">Prototype ini tidak memproses pembayaran sungguhan dan tidak meminta data kartu atau rekening.</p>
        </Section>
      </div>

      <Modal open={confirm} title="Konfirmasi pesanan" onClose={() => setConfirm(false)}
        actions={<>
          <Button variant="secondary" className="flex-1" onClick={() => setConfirm(false)}>Periksa lagi</Button>
          <Button variant="dark" className="flex-1" onClick={pay}>Bayar (simulasi)</Button>
        </>}>
        Total <b className="text-mauve">{rupiah(t.total)}</b> untuk {chosen?.recipient || 'penerima'}, dikirim {formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })} pukul {slot}.
      </Modal>
    </Screen>
  )
}
