import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, SimBadge } from '../components/ui'
import { useStore } from '../store'
import { PROVIDERS } from '../data/catalog'
import { clock, orderStatus, payLeft } from '../lib/orders'
import { rupiah } from '../lib/format'

const digits = (s) => s.replace(/\D/g, '')

// Pola hiasan menyerupai QR; sengaja tidak bisa dipindai.
function DemoQR({ seed }) {
  const n = Number(digits(seed))
  return (
    <svg viewBox="0 0 21 21" className="mx-auto h-48 w-48" role="img" aria-label="Contoh QR, tidak bisa dipindai">
      {Array.from({ length: 441 }, (_, i) => (((i * 7919 + n) * 31) % 97 < 44 ? <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1" height="1" fill="#5B454B" /> : null))}
      <rect x="4" y="8" width="13" height="5" rx="1" fill="#fff" /><text x="10.5" y="11.7" fontSize="3.4" fontWeight="700" textAnchor="middle" fill="#5B454B">DEMO</text>
    </svg>
  )
}

export default function Payment() {
  const { id } = useParams()
  const navigate = useNavigate()
  const order = useStore((s) => s.orders.find((o) => o.id === id))
  const { markPaid } = useStore.getState()
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(Date.now())
  const timer = useRef()
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => { clearInterval(t); clearTimeout(timer.current) }
  }, [])

  if (!order) return <Navigate to="/orders" replace />
  const status = orderStatus(order, now)
  if (status === 'cancelled') return <Navigate to={`/order/${id}`} replace />
  if (status !== 'unpaid') return <Navigate to={`/order/${id}/confirmed`} replace />

  const left = payLeft(order, now)
  const provider = order.provider || PROVIDERS[order.payment]?.[0]
  const done = () => {
    setBusy(true)
    timer.current = setTimeout(() => { markPaid(id); navigate(`/order/${id}/confirmed`, { replace: true }) }, 1500)
  }

  return (
    <Screen header={<Header title="Pembayaran" subtitle={id} backTo="/orders?tab=unpaid" right={<SimBadge />} />}
      footer={<div className="space-y-1">
        <Button full variant="dark" disabled={busy} onClick={done}>{busy ? <><LoaderCircle size={18} className="animate-spin" /> Memeriksa pembayaran…</> : 'Saya sudah bayar (simulasi)'}</Button>
        <Button full variant="ghost" disabled={busy} onClick={() => navigate('/orders?tab=unpaid', { replace: true })}>Bayar nanti, lihat Pesanan Saya</Button>
      </div>}>
      <div className="px-5 pb-8">
        <div className="rounded-[32px] bg-blush p-6 text-center">
          <p className="text-sm">Total pembayaran</p>
          <p className="mt-1 font-display text-4xl">{rupiah(order.total)}</p>
          <p className="mt-3 text-sm" role="timer">Bayar dalam <b className="tabular-nums">{clock(left)}</b></p>
        </div>
        {left > 0 && (order.payment === 'va' ? (
          <section className="mt-5 rounded-3xl bg-white p-5">
            <p className="text-sm font-bold">{provider} Virtual Account</p>
            <p className="mt-4 text-sm text-mauve-soft">Nomor Virtual Account</p>
            <b className="text-sm tabular-nums">•••• •••• •••• {digits(id).slice(-4)}</b>
            <p className="mt-1 text-xs text-mauve-soft">Nomor lengkap terbit setelah toko terhubung ke payment gateway.</p>
            <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-mauve-soft"><li>Buka aplikasi {provider}, pilih Virtual Account.</li><li>Masukkan nomor VA dan cek total tagihan.</li><li>Konfirmasi, lalu kembali ke halaman ini.</li></ol>
          </section>
        ) : (
          <section className="mt-5 rounded-3xl bg-white p-5 text-center">
            <p className="mb-4 text-sm font-bold">{provider}</p>
            <DemoQR seed={id} />
            <p className="mt-4 text-sm text-mauve-soft">Buka {provider}, pindai QR, lalu konfirmasi di halaman ini.</p>
          </section>
        ))}
        <p className="mt-5 rounded-2xl bg-sage-soft p-4 text-sm">Ini simulasi. <b>Jangan transfer uang sungguhan.</b></p>
      </div>
    </Screen>
  )
}
