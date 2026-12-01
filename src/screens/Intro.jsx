import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ItemArt from '../components/ItemArt'
import DemoButtons from '../components/DemoButtons'
import { Button } from '../components/ui'
import { useStore } from '../store'
import { PRODUCT_BY_ID } from '../data/catalog'

export function Logo({ className = 'text-4xl' }) {
  return <span className={`font-display font-semibold tracking-wide text-mauve ${className}`}>BLOOMÉ</span>
}

export function Splash() {
  const navigate = useNavigate()
  const onboarded = useStore((s) => s.onboarded)
  useEffect(() => {
    const t = setTimeout(() => navigate(onboarded ? '/home' : '/onboarding', { replace: true }), 1700)
    return () => clearTimeout(t)
  }, [navigate, onboarded])
  return (
    <div className="flex h-full flex-col items-center justify-center bg-berry text-white">
      <div className="animate-pop">
        <ItemArt item={PRODUCT_BY_ID['blush-whisper']} className="h-56 w-44" round="rounded-t-full rounded-b-3xl" />
      </div>
      <span className="mt-4 animate-fade-up font-display text-5xl font-semibold">BLOOMÉ</span>
      <p className="mt-2 font-display italic text-white animate-fade-up [animation-delay:200ms]">Make Every Moment Bloom.</p>
    </div>
  )
}

const slides = [
  { title: 'Temukan bouquet untuk setiap momen', desc: 'Ulang tahun, wisuda, anniversary, atau sekadar ingin membuat seseorang tersenyum.', product: 'tulip-garden' },
  { title: 'Rangkai bouquet versimu sendiri', desc: 'Bloom Your Own: pilih bunga, warna, wrapping, dan kartu ucapan dengan estimasi harga yang transparan.', product: 'lavender-letter' },
  { title: 'Sesuai anggaran, tepat waktu', desc: 'Cari rekomendasi sesuai budget, atur jadwal kirim, dan simpan pengingat momen spesial.', product: 'sunny-graduate' },
]

export function Onboarding() {
  const [i, setI] = useState(0)
  const navigate = useNavigate()
  const complete = useStore((s) => s.completeOnboarding)
  const finish = () => {
    complete()
    navigate('/login', { replace: true })
  }
  const s = slides[i]
  const p = PRODUCT_BY_ID[s.product]
  return (
    <div className="flex h-full flex-col bg-ivory">
      <div className="flex justify-end p-4">
        <button onClick={finish} className="h-10 rounded-full px-4 text-sm font-medium text-mauve-soft hover:bg-blush">Lewati</button>
      </div>
      <div key={i} className="flex flex-1 flex-col items-center px-8 animate-fade-up">
        <ItemArt key={p.id} item={p} className="h-64 w-52" round="rounded-t-full rounded-b-[36px]" />
        <h1 className="mt-6 text-center font-display text-[28px] leading-tight">{s.title}</h1>
        <p className="mt-3 text-center text-[15px] leading-relaxed text-mauve-soft">{s.desc}</p>
      </div>
      <div className="px-6 pb-5">
        <div className="mb-6 flex justify-center gap-2" aria-label={`Slide ${i + 1} dari ${slides.length}`}>
          {slides.map((_, j) => (
            <span key={j} className={`h-2 rounded-full transition-all ${j === i ? 'w-7 bg-berry' : 'w-2 bg-dusty'}`} />
          ))}
        </div>
        <Button full onClick={() => (i < slides.length - 1 ? setI(i + 1) : finish())}>
          {i < slides.length - 1 ? 'Lanjut' : 'Mulai'}
        </Button>
        <DemoButtons className="mt-3" />
      </div>
    </div>
  )
}
