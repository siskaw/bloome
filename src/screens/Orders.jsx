import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, CheckCircle2, ChefHat, ClipboardList, PackageCheck, PackageOpen, Truck } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, Chip, EmptyState, SimBadge } from '../components/ui'
import Bouquet from '../components/Bouquet'
import { useStore } from '../store'
import { ORDER_STAGES, PAYMENT_METHODS } from '../data/catalog'
import { formatDate, formatDateTime, rupiah } from '../lib/format'

const stageIcons = [ClipboardList, ChefHat, PackageOpen, PackageCheck]

const useOrder = () => {
  const { id } = useParams()
  return useStore((s) => s.orders.find((o) => o.id === id))
}

const NotFound = () => (
  <Screen header={<Header title="Pesanan" />}>
    <EmptyState icon={ClipboardList} title="Pesanan tidak ditemukan" desc="Data pesanan demo mungkin sudah direset." />
  </Screen>
)

export function StatusBadge({ stage }) {
  const done = stage >= ORDER_STAGES.length - 1
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${done ? 'bg-sage-soft text-sage-dark' : 'bg-blush text-mauve'}`}>
      {ORDER_STAGES[stage].name}
    </span>
  )
}

export function OrderConfirmation() {
  const order = useOrder()
  const navigate = useNavigate()
  if (!order) return <NotFound />
  return (
    <Screen footer={
      <div className="space-y-2">
        <Button full onClick={() => navigate(`/order/${order.id}`, { replace: true })}>Lacak pesanan</Button>
        <Button full variant="ghost" onClick={() => navigate('/home', { replace: true })}>Kembali ke Home</Button>
      </div>
    }>
      <div className="flex flex-col items-center px-6 pb-6 pt-12 text-center">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-sage-soft animate-pop">
          <CheckCircle2 size={48} className="text-sage-dark" strokeWidth={1.6} />
        </div>
        <h1 className="mt-6 font-display text-[28px] leading-tight">Pesanan berhasil dibuat!</h1>
        <p className="mt-2 text-sm text-mauve-soft">Terima kasih. Florist kami akan segera menyiapkan bouquetmu.</p>
        <div className="mt-3"><SimBadge>Transaksi simulasi · bukan pesanan nyata</SimBadge></div>

        <div className="mt-6 w-full rounded-3xl border border-line bg-white p-5 text-left text-sm">
          <div className="flex justify-between"><span className="text-mauve-soft">Nomor pesanan</span><b className="font-bold">{order.id}</b></div>
          <div className="mt-2 flex justify-between"><span className="text-mauve-soft">Pengiriman</span><span>{formatDate(order.deliveryDate, { day: 'numeric', month: 'short' })}, {order.slot}</span></div>
          <div className="mt-2 flex justify-between"><span className="text-mauve-soft">Penerima</span><span>{order.address?.recipient}</span></div>
          <div className="mt-2 flex justify-between"><span className="text-mauve-soft">Pembayaran</span><span>{PAYMENT_METHODS.find((m) => m.id === order.payment)?.name}</span></div>
          <div className="mt-3 flex justify-between border-t border-dashed border-line pt-3 text-base font-bold"><span>Total</span><span className="tabular-nums">{rupiah(order.total)}</span></div>
        </div>
      </div>
    </Screen>
  )
}

export function OrderTracking() {
  const order = useOrder()
  const advance = useStore((s) => s.advanceOrder)
  if (!order) return <NotFound />
  const last = ORDER_STAGES.length - 1
  return (
    <Screen header={<Header title="Lacak pesanan" subtitle={order.id} backTo="/orders" />}>
      <div className="px-5 pb-8">
        <div className="flex items-center gap-3 rounded-3xl bg-blush p-4">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white"><Truck size={22} /></span>
          <div className="flex-1">
            <p className="text-xs text-mauve-soft">Status saat ini</p>
            <p className="font-display text-xl">{ORDER_STAGES[order.stage].name}</p>
          </div>
          <SimBadge />
        </div>

        <ol className="mt-6" aria-label="Tahapan pesanan">
          {ORDER_STAGES.map((s, i) => {
            const Icon = stageIcons[i]
            const done = i <= order.stage
            return (
              <li key={s.id} className="flex gap-4" aria-current={i === order.stage ? 'step' : undefined}>
                <div className="flex flex-col items-center">
                  <span className={`grid h-11 w-11 place-items-center rounded-full ${i === order.stage ? 'bg-mauve text-white' : done ? 'bg-sage text-white' : 'border border-line bg-white text-mauve-soft'}`}>
                    {done && i < order.stage ? <Check size={18} /> : <Icon size={18} />}
                  </span>
                  {i < last && <span className={`w-0.5 flex-1 ${i < order.stage ? 'bg-sage' : 'bg-line'} min-h-8`} />}
                </div>
                <div className="pb-6 pt-2">
                  <p className={`font-medium ${done ? '' : 'text-mauve-soft'}`}>{s.name}</p>
                  <p className="text-sm text-mauve-soft">{s.desc}</p>
                  {order.stageTimes[i] && <p className="mt-0.5 text-xs text-mauve-soft">{formatDateTime(order.stageTimes[i])}</p>}
                </div>
              </li>
            )
          })}
        </ol>

        {order.stage < last && (
          <Button full variant="sage" onClick={() => advance(order.id)}>Simulasikan tahap berikutnya</Button>
        )}

        <section className="mt-6 rounded-3xl border border-line bg-white p-4 text-sm">
          <h2 className="font-bold">Dikirim ke</h2>
          <p className="mt-1">{order.address?.recipient} · {order.address?.phone}</p>
          <p className="text-mauve-soft">{order.address?.address}</p>
          <p className="mt-2 text-mauve-soft">{formatDate(order.deliveryDate, { weekday: 'long', day: 'numeric', month: 'long' })}, {order.slot}</p>
          <h2 className="mt-4 font-bold">Item</h2>
          <ul className="mt-2 space-y-2">
            {order.items.map((i) => (
              <li key={i.key} className="flex items-center gap-3">
                <div className="h-14 w-12 shrink-0 rounded-xl bg-blush"><Bouquet blooms={i.view.blooms} wrapId={i.view.wrap} fillers={i.view.fillers} className="h-full w-full" /></div>
                <span className="flex-1">{i.view.name} <span className="text-mauve-soft">× {i.qty}</span></span>
                <span className="tabular-nums">{rupiah(i.unitPrice * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-dashed border-line pt-3 font-bold"><span>Total</span><span className="tabular-nums">{rupiah(order.total)}</span></div>
        </section>
      </div>
    </Screen>
  )
}

export function OrderHistory() {
  const orders = useStore((s) => s.orders)
  const navigate = useNavigate()
  const [tab, setTab] = useState('active')
  const list = orders.filter((o) => (tab === 'active' ? o.stage < 3 : o.stage === 3))
  return (
    <Screen header={<Header title="Riwayat pesanan" />}>
      <div className="flex gap-2 px-5 pb-3">
        <Chip active={tab === 'active'} onClick={() => setTab('active')}>Berlangsung</Chip>
        <Chip active={tab === 'done'} onClick={() => setTab('done')}>Selesai</Chip>
      </div>
      {list.length ? (
        <ul className="space-y-3 px-5 pb-8">
          {list.map((o) => (
            <li key={o.id}>
              <Link to={`/order/${o.id}`} className="flex gap-3 rounded-3xl border border-line bg-white p-3">
                <div className="h-20 w-16 shrink-0 rounded-2xl bg-blush"><Bouquet blooms={o.items[0].view.blooms} wrapId={o.items[0].view.wrap} fillers={o.items[0].view.fillers} className="h-full w-full" /></div>
                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex items-center justify-between gap-2"><b className="truncate font-medium">{o.id}</b><StatusBadge stage={o.stage} /></div>
                  <p className="mt-1 truncate text-mauve-soft">{o.items.map((i) => i.view.name).join(', ')}</p>
                  <p className="mt-1 flex justify-between"><span className="text-mauve-soft">{formatDate(o.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}</span><b className="tabular-nums">{rupiah(o.total)}</b></p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={ClipboardList} title={tab === 'active' ? 'Tidak ada pesanan berjalan' : 'Belum ada pesanan selesai'}
          desc="Pesanan yang kamu buat lewat checkout simulasi akan muncul di sini."
          action={<Button onClick={() => navigate('/explore')}>Mulai belanja</Button>} />
      )}
    </Screen>
  )
}
