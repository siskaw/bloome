import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import qrcode from 'qrcode-generator'
import { Copy, Heart } from 'lucide-react'
import Bouquet from '../components/Bouquet'
import GreetingCard from '../components/GreetingCard'
import { FlowerPhoto } from '../components/ItemArt'
import { Button, EmptyState } from '../components/ui'
import { useStore } from '../store'
import { FLOWER_BY_ID } from '../data/catalog'
import { giftLink, kindsOf, readGift } from '../lib/gift'
import { calmMotion } from '../lib/motion'

function QR({ text }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, 'L')
    q.addData(text)
    q.make()
    const n = q.getModuleCount()
    let d = ''
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
    return { n, d }
  }, [text])
  return <svg viewBox={`-4 -4 ${n + 8} ${n + 8}`} className="mx-auto w-full max-w-[260px] rounded-2xl bg-white" role="img" aria-label="QR kartu ucapan" shapeRendering="crispEdges"><path d={d} fill="#000" /></svg>
}

// Blok QR di rincian pesanan (pelanggan dan pemilik).
export function GiftQR({ gift, owner }) {
  const link = giftLink(gift.card, gift.item)
  const { showToast } = useStore.getState()
  const local = ['localhost', '127.0.0.1'].includes(location.hostname) || location.hostname.endsWith('.localhost')
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); showToast('Link kartu disalin') } catch { showToast('Tidak bisa menyalin otomatis') }
  }
  return (
    <section className="rounded-3xl bg-white p-4 text-center">
      <h2 className="font-display text-xl">Kartu hidup untuk {gift.card.to || 'penerima'}</h2>
      <p className="mb-3 mt-1 text-sm text-mauve-soft">{owner ? 'Cetak QR ini di kartu ucapan.' : 'Penerima memindai QR ini, lalu buketnya mekar.'}</p>
      <QR text={link} />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={link} target="_blank" rel="noreferrer" className="grid h-11 place-items-center rounded-full bg-berry text-sm font-medium text-white">Lihat kartunya</a>
        <Button size="sm" variant="secondary" className="!h-11" onClick={copy}><Copy size={16} /> Salin link</Button>
      </div>
      <p className="mt-3 text-xs text-mauve-soft">Siapa pun yang punya link bisa membaca isinya.{local && ' Dari HP lain baru bisa dibuka setelah website dipublikasikan.'}</p>
    </section>
  )
}

// Halaman penerima: tanpa login, tanpa menu toko.
export default function Gift() {
  const { code } = useParams()
  return <Reveal key={code} gift={readGift(code)} />
}

function Reveal({ gift }) {
  const [open, setOpen] = useState(false)
  const [n, setN] = useState(0)
  const [pick, setPick] = useState(null)
  const total = gift?.blooms.length || 0
  useEffect(() => {
    if (!open || n >= total) return
    if (calmMotion()) { setN(total); return }
    const t = setTimeout(() => setN(n + 1), n ? Math.max(90, 320 - total * 12) : 500)
    return () => clearTimeout(t)
  }, [open, n, total])

  if (!gift) return <div className="grid h-full place-items-center bg-ivory"><EmptyState icon={Heart} title="Kartu tidak terbaca" desc="Link-nya mungkin terpotong. Minta pengirim membagikannya lagi." /></div>

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="flex h-full w-full flex-col items-center justify-center bg-berry px-8 text-center text-white">
        <svg viewBox="0 0 200 150" className="envelope w-64" aria-hidden="true"><path d="M10 30H190V140H10Z" fill="#FFDDE7" /><path d="M10 140L80 82M190 140L120 82" stroke="#FF9DBD" strokeWidth="3" /><path d="M10 30L100 100L190 30Z" fill="#FFF1F5" stroke="#FF9DBD" strokeWidth="3" strokeLinejoin="round" /><path d="M100 112C74 96 86 78 100 90C114 78 126 96 100 112Z" fill="#BE1E56" /></svg>
        <span className="mt-8 font-display text-4xl leading-tight">{gift.card.to ? `Untuk ${gift.card.to}` : 'Untukmu'}</span>
        <span className="mt-3">Ada bunga dan pesan yang menunggu.</span>
        <span className="mt-8 grid h-14 place-items-center rounded-full bg-marigold px-8 font-medium text-mauve-ink">Buka kartu</span>
      </button>
    )
  }
  const done = n >= total
  const kinds = kindsOf(gift.blooms)
  return (
    <div className="scroll-area relative h-full overflow-y-auto overflow-x-hidden bg-ivory">
      {total > 0 && <div className="studio px-4 pt-8"><Bouquet blooms={gift.blooms.slice(0, n)} wrapId={gift.wrapId} fillers={done ? gift.fillers : []} empty="" className="mx-auto h-[380px] w-full" title="Buket untukmu" spark={n ? { ...gift.blooms[n - 1], key: n } : null} /></div>}
      {done && (
        <div className="animate-fade-up space-y-6 px-5 pb-12 pt-6">
          <GreetingCard card={gift.card} />
          {kinds.length > 0 && (
            <section>
              <h2 className="font-display text-2xl">Bunganya juga bicara</h2>
              <p className="mt-1 text-sm text-mauve-soft">Ketuk untuk membaca artinya.</p>
              <div className="mt-3 grid grid-cols-2 gap-3">{kinds.map((t) => <button key={t} aria-pressed={pick === t} onClick={() => setPick(pick === t ? null : t)} className="overflow-hidden rounded-3xl bg-white text-left"><FlowerPhoto typeId={t} colorId={gift.blooms.find((b) => b.type === t).color} width={300} className="h-28 w-full" /><span className="block min-h-[72px] p-3 text-sm"><b>{FLOWER_BY_ID[t].name}</b><br />{pick === t ? FLOWER_BY_ID[t].meaning : 'Apa artinya?'}</span></button>)}</div>
            </section>
          )}
          <p className="text-center text-sm text-mauve-soft">Dirangkai di <Link to="/home" className="font-medium underline underline-offset-4">BLOOMÉ</Link> (demo portofolio)</p>
        </div>
      )}
    </div>
  )
}
