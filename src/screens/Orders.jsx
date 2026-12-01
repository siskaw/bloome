import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, CheckCircle2, CircleCheck, CircleX, ClipboardList, MapPin, Package, Star, Truck, Wallet } from 'lucide-react'
import { Badge, CartButton, Header, Screen } from '../components/layout'
import { BottomSheet, Button, EmptyState, Modal, SimBadge, inputCls } from '../components/ui'
import ItemArt from '../components/ItemArt'
import GreetingCard from '../components/GreetingCard'
import { useStore } from '../store'
import { ORDER_STAGES, PAYMENT_METHODS } from '../data/catalog'
import { GiftQR } from './Gift'
import { ChatButton, Stars } from './Talk'
import { giftsOf } from '../lib/gift'
import { needsProof, proofLeft, proofState } from '../lib/proof'
import { cancelReason, clock, ORDER_TABS, orderStatus, payLeft, TAB_LABEL } from '../lib/orders'
import { formatDate, formatDateTime, rupiah } from '../lib/format'

const REASONS = ['Ingin mengubah alamat', 'Ingin mengubah pesanan', 'Menemukan pilihan lain', 'Tidak jadi membeli']
const payName = (o) => [PAYMENT_METHODS.find((m) => m.id === o.payment)?.name, o.provider].filter(Boolean).join(' · ')

function useNow() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}
const useOrder = () => {
  const { id } = useParams()
  return useStore((s) => s.orders.find((o) => o.id === id))
}
const NotFound = () => (
  <Screen nav header={<Header title="Pesanan" backTo="/orders" />}>
    <EmptyState icon={ClipboardList} title="Pesanan tidak ditemukan" desc="Data pesanan demo mungkin sudah direset." />
  </Screen>
)

// Tombol aksi mengikuti status, dipakai di daftar dan rincian pesanan.
function Actions({ order, status, detail }) {
  const navigate = useNavigate()
  const { cancelOrder, receiveOrder, rateOrder, buyAgain } = useStore.getState()
  const [sheet, setSheet] = useState('')
  const [reason, setReason] = useState(REASONS[0])
  const [stars, setStars] = useState(5)
  const [review, setReview] = useState('')
  const open = (tab) => navigate(`/orders?tab=${tab}`, { replace: true })
  const again = <Button size="sm" variant="secondary" className="!h-10 !px-2" onClick={() => { buyAgain(order.id); navigate('/cart') }}>Beli lagi</Button>
  const cancel = <Button size="sm" variant="secondary" className="!h-10 !px-2" onClick={() => setSheet('cancel')}>Batalkan</Button>
  const main = (label, onClick) => <Button size="sm" className="!h-10 !px-2" onClick={onClick}>{label}</Button>
  return (
    <>
      <div className="flex items-center gap-2 [&>*]:flex-1 [&>span]:justify-center [&>span]:text-center">
        {status === 'unpaid' && <>{cancel}{main('Bayar sekarang', () => navigate(`/order/${order.id}/pay`))}</>}
        {status === 'packed' && <>{order.cancelRequest ? <span className="flex h-10 items-center text-xs">Menunggu persetujuan batal</span> : order.cancelRejected ? <span className="flex h-10 items-center text-xs">Pembatalan ditolak toko</span> : cancel}{!detail && main(proofState(order) === 'wait' ? 'Cek foto buket' : 'Lihat rincian', () => navigate(`/order/${order.id}`))}</>}
        {status === 'shipped' && <>{!detail && <Button size="sm" variant="secondary" className="!h-10 !px-2" onClick={() => navigate(`/order/${order.id}`)}>Lacak</Button>}{main('Pesanan diterima', () => setSheet('receive'))}</>}
        {status === 'done' && <>{again}{order.rating ? <span className="flex h-10 items-center gap-1 px-2 text-sm"><Star size={16} className="fill-[#E8B15A] text-[#E8B15A]" /> {order.rating}/5</span> : main('Beri ulasan', () => setSheet('rate'))}</>}
        {status === 'cancelled' && again}
      </div>
      <BottomSheet open={sheet === 'cancel'} title="Alasan pembatalan" onClose={() => setSheet('')}
        footer={<Button full variant="dark" onClick={() => { cancelOrder(order.id, reason); setSheet(''); open(order.stage ? 'packed' : 'cancelled') }}>{order.stage ? 'Minta pembatalan' : 'Batalkan pesanan'}</Button>}>
        {REASONS.map((r) => <label key={r} className="flex min-h-12 items-center gap-3"><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="h-5 w-5 accent-[#5B454B]" />{r}</label>)}
        {order.paid !== false && order.payment !== 'cod' && <p className="mt-2 text-sm text-mauve-soft">Dana simulasi dikembalikan ke {order.provider}.</p>}
      </BottomSheet>
      <BottomSheet open={sheet === 'rate'} title="Tulis ulasan" onClose={() => setSheet('')}
        footer={<Button full onClick={() => { rateOrder(order.id, stars, review); setSheet('') }}>Kirim ulasan</Button>}>
        <div className="flex justify-center gap-1 py-6">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setStars(n)} aria-label={`${n} bintang`} aria-pressed={stars >= n} className="p-1.5"><Star size={36} className={stars >= n ? 'fill-[#E8B15A] text-[#E8B15A]' : 'text-mauve-soft'} /></button>)}</div>
        <textarea value={review} maxLength={300} onChange={(e) => setReview(e.target.value)} aria-label="Komentar" placeholder="Ceritakan bunga, rangkaian, atau pengirimannya" className={`${inputCls} min-h-28 resize-none`} />
        <p className="mt-1 text-xs text-mauve-soft">{review.length}/300. Nama depanmu tampil di ulasan.</p>
      </BottomSheet>
      <Modal open={sheet === 'receive'} title="Pesanan sudah diterima?" onClose={() => setSheet('')}
        actions={<><Button variant="secondary" className="flex-1" onClick={() => setSheet('')}>Belum</Button><Button variant="dark" className="flex-1" onClick={() => { receiveOrder(order.id); setSheet(''); open('done') }}>Sudah</Button></>}>
        Setelah dikonfirmasi, pesanan pindah ke Selesai.
      </Modal>
    </>
  )
}

// Foto buket dari florist, menunggu jawaban pelanggan.
function ProofCard({ order, now }) {
  const { answerProof } = useStore.getState()
  const [ask, setAsk] = useState(false)
  const [note, setNote] = useState('')
  const st = proofState(order, now)
  if (!order.proof) return null
  const title = { wait: 'Buketmu sudah jadi!', revise: 'Florist sedang merevisi', ok: 'Foto buket asli' }[st]
  return (
    <section className="overflow-hidden rounded-3xl bg-white">
      <img src={order.proof.photo} alt="Foto buket asli dari florist" className="max-h-96 w-full object-cover" />
      <div className="p-4">
        <h2 className="font-display text-2xl">{title}</h2>
        {st === 'wait' && <p className="mt-1">Cek hasilnya dulu. Tanpa jawaban dalam <b className="tabular-nums">{clock(proofLeft(order, now))}</b>, buket dianggap disetujui.</p>}
        {st === 'revise' && <p className="mt-1">Catatanmu: {order.proof.note}</p>}
        {st === 'wait' && !order.cancelRequest && order.stage === 1 && (
          <div className="mt-4 flex gap-2">
            {!order.proof.revised && <Button variant="secondary" className="flex-1" onClick={() => setAsk(true)}>Minta revisi</Button>}
            <Button className="flex-1" onClick={() => answerProof(order.id, true)}>Setujui</Button>
          </div>
        )}
        {st === 'wait' && order.proof.revised && <p className="mt-2 text-mauve-soft">Revisi sudah dipakai (maksimal 1 kali).</p>}
      </div>
      <BottomSheet open={ask} title="Apa yang perlu diubah?" onClose={() => setAsk(false)} footer={<Button full disabled={note.trim().length < 5} onClick={() => { answerProof(order.id, false, note.trim()); setAsk(false) }}>Kirim permintaan</Button>}>
        <textarea value={note} maxLength={150} onChange={(e) => setNote(e.target.value)} aria-label="Catatan revisi" placeholder="Mis. mawar di kiri digeser ke tengah" className={`${inputCls} min-h-28 resize-none`} />
        <p className="mt-2 text-sm text-mauve-soft">Revisi hanya bisa diminta satu kali.</p>
      </BottomSheet>
    </section>
  )
}

function Item({ i }) {
  return (
    <div className="flex gap-3">
      <div className="h-16 w-16 shrink-0"><ItemArt item={i.view} width={200} className="h-full w-full" round="rounded-xl" /></div>
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div><p className="truncate text-sm font-medium leading-tight">{i.view.name}</p><p className="mt-0.5 truncate text-xs text-mauve-soft">{i.view.sub}</p></div>
        <p className="flex justify-between text-xs"><span className="text-mauve-soft">x{i.qty}</span><span className="tabular-nums">{rupiah(i.unitPrice)}</span></p>
      </div>
    </div>
  )
}

const TAB_ICON = { unpaid: [Wallet, 'Bayar'], packed: [Package, 'Dikemas'], shipped: [Truck, 'Dikirim'], done: [CircleCheck, 'Selesai'], cancelled: [CircleX, 'Batal'] }

// Pesanan Saya
export function OrderHistory() {
  const orders = useStore((s) => s.orders)
  const navigate = useNavigate()
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const count = (t) => orders.filter((o) => orderStatus(o, now) === t).length
  const tab = TAB_LABEL[params.get('tab')] ? params.get('tab') : ORDER_TABS.find(([t]) => count(t))?.[0] || 'unpaid'
  const list = orders.filter((o) => orderStatus(o, now) === tab)
  return (
    <Screen nav header={<Header title="Pesanan Saya" right={<CartButton />} />}>
      <div className="sticky top-0 z-10 grid grid-cols-5 bg-ivory px-3" role="tablist" aria-label="Status pesanan">
        {ORDER_TABS.map(([t]) => {
          const [I, l] = TAB_ICON[t]
          const on = tab === t
          return (
            <button key={t} role="tab" aria-selected={on} aria-label={`${TAB_LABEL[t]}, ${count(t)} pesanan`} onClick={() => setParams({ tab: t }, { replace: true })}
              className={`flex h-16 flex-col items-center justify-center gap-1.5 border-b-2 text-xs ${on ? 'border-berry font-bold text-berry' : 'border-line text-mauve-soft'}`}>
              <span className="relative"><I size={20} strokeWidth={on ? 2.2 : 1.8} />{count(t) > 0 && <Badge n={count(t)} />}</span>{l}
            </button>
          )
        })}
      </div>
      {list.length ? (
        <ul className="space-y-3 px-5 py-4">
          {list.map((o) => {
            const st = orderStatus(o, now)
            return (
              <li key={o.id} className="rounded-2xl bg-white p-4">
                <Link to={`/order/${o.id}`} className="block">
                  <div className="mb-3 flex items-center justify-between border-b border-line pb-3 text-xs"><span className="text-mauve-soft">{o.id}</span><span className="font-bold text-berry">{TAB_LABEL[st]}</span></div>
                  <Item i={o.items[0]} />
                  {o.items.length > 1 && <p className="mt-2 text-xs text-mauve-soft">+ {o.items.length - 1} produk lain</p>}
                  <p className="mb-4 mt-3 flex items-center justify-between"><span className="text-xs text-mauve-soft">Total {o.items.reduce((n, i) => n + i.qty, 0)} produk</span><b className="text-sm tabular-nums text-berry">{rupiah(o.total)}</b></p>
                  {st === 'unpaid' && <p className="mb-3 text-sm">Bayar dalam <b className="tabular-nums">{clock(payLeft(o, now))}</b></p>}
                  {st === 'cancelled' && <p className="mb-3 text-sm text-mauve-soft">{cancelReason(o)}</p>}
                </Link>
                <Actions order={o} status={st} />
              </li>
            )
          })}
        </ul>
      ) : <EmptyState icon={ClipboardList} title="Belum ada pesanan" desc={`Pesanan berstatus ${TAB_LABEL[tab]} akan muncul di sini.`} action={<Button onClick={() => navigate('/explore')}>Mulai belanja</Button>} />}
    </Screen>
  )
}

export function OrderConfirmation() {
  const order = useOrder()
  const navigate = useNavigate()
  if (!order) return <NotFound />
  const st = orderStatus(order)
  if (st === 'unpaid') return <Navigate to={`/order/${order.id}/pay`} replace />
  if (st === 'cancelled') return <Navigate to={`/order/${order.id}`} replace />
  const cod = order.payment === 'cod'
  return (
    <Screen nav footer={<div className="space-y-2"><Button full onClick={() => navigate('/orders?tab=packed', { replace: true })}>Lihat Pesanan Saya</Button><Button full variant="ghost" onClick={() => navigate('/home', { replace: true })}>Belanja lagi</Button></div>}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <span key={i} className="petal" style={{ left: `${(i * 37) % 100}%`, background: ['#BE1E56', '#FFC247', '#FF9DBD'][i % 3], animationDelay: `${(i % 6) * 0.25}s`, animationDuration: `${2.4 + (i % 4) * 0.5}s` }} />)}</div>
      <div className="flex flex-col items-center px-6 pb-6 pt-12 text-center">
        <CheckCircle2 size={72} className="animate-pop text-sage-dark" strokeWidth={1.4} />
        <h1 className="mt-5 font-display text-3xl leading-tight">{cod ? 'Pesanan berhasil dibuat' : 'Pembayaran berhasil'}</h1>
        <p className="mt-2 text-sm text-mauve-soft">{cod ? `Siapkan ${rupiah(order.total)} saat pesanan tiba.` : 'Toko akan segera menyiapkan pesananmu.'}</p>
        <div className="mt-3"><SimBadge>Transaksi simulasi</SimBadge></div>
        <dl className="mt-6 w-full space-y-2 rounded-3xl bg-white p-5 text-sm">
          {[['No. pesanan', order.id], ['Pengiriman', `${formatDate(order.deliveryDate, { day: 'numeric', month: 'short' })}, ${order.slot}`], ['Penerima', order.address?.recipient], ['Pembayaran', payName(order)]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-mauve-soft">{k}</dt><dd className="text-right">{v}</dd></div>)}
          <div className="flex justify-between border-t border-line pt-3 text-base font-bold"><dt>Total</dt><dd>{rupiah(order.total)}</dd></div>
        </dl>
      </div>
    </Screen>
  )
}

// Rincian dan pelacakan pesanan
export function OrderTracking() {
  const order = useOrder()
  const now = useNow()
  if (!order) return <NotFound />
  const st = orderStatus(order, now)
  const line = {
    unpaid: `Bayar dalam ${clock(payLeft(order, now))}`, packed: order.stage === 1 && needsProof(order) ? { none: 'Florist merangkai, foto hasil akan dikirim', wait: 'Cek foto buketmu di bawah', revise: 'Florist sedang merevisi buketmu', ok: 'Buket disetujui, menunggu dikirim' }[proofState(order, now)] : ORDER_STAGES[order.stage].desc,
    shipped: 'Pesanan dalam perjalanan ke penerima', done: 'Terima kasih sudah berbelanja', cancelled: cancelReason(order),
  }[st]
  return (
    <Screen header={<Header title="Rincian Pesanan" subtitle="Simulasi" backTo={`/orders?tab=${st}`} right={<ChatButton to={`/chat?order=${order.id}`} label="Tanya soal pesanan ini" className="!w-auto flex gap-1.5 px-4 text-sm font-bold" text="Tanya" />} />} footer={<Actions order={order} status={st} detail />}>
      <div className="bg-mauve px-6 py-5 text-white"><p className="font-display text-2xl">{TAB_LABEL[st]}</p><p className="mt-1 text-sm text-white/85">{line}</p></div>
      <div className="space-y-3 px-5 py-4 text-sm">
        {st !== 'cancelled' && <ProofCard order={order} now={now} />}
        {['packed', 'shipped', 'done'].includes(st) && (
          <ol className="rounded-3xl bg-white p-5" aria-label="Status pengiriman">
            {ORDER_STAGES.map((s, i) => (
              <li key={s.id} className="flex gap-3" aria-current={i === order.stage ? 'step' : undefined}>
                <div className="flex flex-col items-center"><span className={`grid h-6 w-6 place-items-center rounded-full ${i <= order.stage ? 'bg-sage-dark text-white' : 'border border-line'}`}>{i <= order.stage && <Check size={14} />}</span>{i < 3 && <span className={`min-h-8 w-0.5 flex-1 ${i < order.stage ? 'bg-sage-dark' : 'bg-line'}`} />}</div>
                <div className={`pb-3 ${i > order.stage ? 'text-mauve-soft' : ''}`}><p className="font-medium">{s.name}</p><p className="text-mauve-soft">{s.desc}</p>{order.stageTimes[i] && <p className="text-xs text-mauve-soft">{formatDateTime(order.stageTimes[i])}</p>}</div>
              </li>
            ))}
          </ol>
        )}
        <section className="flex gap-3 rounded-3xl bg-white p-4"><MapPin size={18} className="shrink-0 text-sage-dark" /><div><p><b>{order.address?.recipient}</b> · {order.address?.phone}</p><p className="text-mauve-soft">{order.address?.address}</p><p className="mt-2">{formatDate(order.deliveryDate, { weekday: 'long', day: 'numeric', month: 'long' })}, {order.slot}</p></div></section>
        <section className="space-y-3 rounded-3xl bg-white p-4">{order.items.map((i) => (i.view.link ? <Link key={i.key} to={i.view.link} className="block"><Item i={i} /></Link> : <Item key={i.key} i={i} />))}</section>
        {order.items.filter((i) => i.custom).map((i) => <div key={i.key} className="h-72"><ItemArt item={i.view} className="h-full w-full" /></div>)}
        {order.card && <GreetingCard card={order.card} />}
        {st !== 'cancelled' && st !== 'unpaid' && giftsOf(order).map((g) => <GiftQR key={g.key} gift={g} />)}
        <dl className="space-y-2 rounded-3xl bg-white p-4">
          {[['Subtotal', rupiah(order.subtotal)], order.cardFee > 0 && ['Kartu ucapan', rupiah(order.cardFee)], ['Ongkos kirim', rupiah(order.shipping)], order.discount > 0 && [`Voucher ${order.voucher}`, `−${rupiah(order.discount)}`]].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between"><dt>{k}</dt><dd>{v}</dd></div>)}
          <div className="flex justify-between border-t border-line pt-2 font-bold"><dt>Total</dt><dd>{rupiah(order.total)}</dd></div>
        </dl>
        {order.rating && <section className="rounded-3xl bg-white p-4"><b>Ulasanmu</b><br /><Stars n={order.rating} />{order.review && <p className="break-words">{order.review}</p>}{order.reviewReply && <p className="mt-2 break-words rounded-2xl bg-blush p-3"><b>Balasan toko:</b> {order.reviewReply}</p>}</section>}
        <dl className="space-y-2 rounded-3xl bg-white p-4 text-mauve-soft">
          {[['No. pesanan', order.id], ['Metode', payName(order)], ['Dibuat', formatDateTime(order.createdAt)], order.paidAt && ['Dibayar', formatDateTime(order.paidAt)], order.courier && ['Kurir', [order.courier, order.resi].filter(Boolean).join(' · ')], order.message && ['Pesan', order.message]].filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt>{k}</dt><dd className="text-right text-mauve">{v}</dd></div>)}
        </dl>
      </div>
    </Screen>
  )
}
