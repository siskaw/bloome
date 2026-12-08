import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ItemArt from '../components/ItemArt'
import { Heart } from 'lucide-react'
import { Button } from '../components/ui'
import { useStore } from '../store'
import { PRODUCT_BY_ID } from '../data/catalog'

export function Logo({ className = 'text-4xl' }) {
  return <span className={`font-display tracking-wide text-mauve ${className}`}>BLOOMÉ</span>
}

// Layar pembuka. Pengguna yang belum masuk memilih sendiri: Masuk, Daftar, atau lihat-lihat dulu.
export function Splash() {
  const navigate = useNavigate()
  const signedIn = useStore((s) => !!s.user)
  useEffect(() => {
    if (!signedIn) return
    const t = setTimeout(() => navigate('/home', { replace: true }), 1500)
    return () => clearTimeout(t)
  }, [navigate, signedIn])
  return (
    <div className="flex h-full flex-col bg-berry px-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-white">
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="animate-pop">
          <ItemArt item={PRODUCT_BY_ID['blush-whisper']} className="aspect-[11/14] h-[min(14rem,30dvh)] w-auto" round="rounded-t-full rounded-b-3xl" />
        </div>
        <span className="mt-5 animate-fade-up font-display text-5xl">BLOOMÉ</span>
        <p className="mt-2 animate-fade-up font-display italic [animation-delay:200ms]">Make Every Moment Bloom.</p>
      </div>
      {!signedIn && (
        <div className="grid animate-fade-up gap-3 [animation-delay:350ms]">
          <button onClick={() => navigate('/login')} className="h-12 rounded-full bg-white text-sm font-semibold text-berry transition hover:bg-ivory">Masuk</button>
          <button onClick={() => navigate('/login?mode=register')} className="h-12 rounded-full border border-white/70 text-sm font-semibold text-white transition hover:bg-white/10">Daftar</button>
          <button onClick={() => navigate('/home')} className="mx-auto h-11 px-3 text-sm text-white/85 underline-offset-4 hover:underline">Lihat-lihat dulu</button>
        </div>
      )}
      <p className="mt-2 flex items-center justify-center gap-1 text-xs text-white/70">by siskawnr <Heart size={11} className="fill-white/80 text-white/80" aria-label="love" /></p>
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
      <div key={i} className="scroll-area flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-8 animate-fade-up">
        <ItemArt key={p.id} item={p} className="aspect-[13/16] h-[min(16rem,34dvh)] w-auto shrink-0" round="rounded-t-full rounded-b-[36px]" />
        <h1 className="mt-6 text-center font-display text-3xl leading-tight">{s.title}</h1>
        <p className="mt-3 text-center text-base leading-relaxed text-mauve-soft">{s.desc}</p>
      </div>
      <div className="shrink-0 px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mb-6 flex justify-center gap-2" aria-label={`Slide ${i + 1} dari ${slides.length}`}>
          {slides.map((_, j) => (
            <span key={j} className={`h-2 rounded-full transition-all ${j === i ? 'w-7 bg-berry' : 'w-2 bg-dusty'}`} />
          ))}
        </div>
        <Button full onClick={() => (i < slides.length - 1 ? setI(i + 1) : finish())}>
          {i < slides.length - 1 ? 'Lanjut' : 'Mulai'}
        </Button>
      </div>
    </div>
  )
}
