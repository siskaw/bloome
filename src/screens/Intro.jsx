import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Bouquet from '../components/Bouquet'
import { Button, Field, inputCls, SimBadge } from '../components/ui'
import { useStore } from '../store'
import { PRODUCT_BY_ID } from '../data/catalog'

export function Logo({ className = 'text-4xl' }) {
  return <span className={`font-display font-semibold tracking-wide text-mauve ${className}`}>BLOOMÉ</span>
}

export function Splash() {
  const navigate = useNavigate()
  const { onboarded, user } = useStore()
  useEffect(() => {
    const t = setTimeout(() => navigate(!onboarded ? '/onboarding' : user ? '/home' : '/login', { replace: true }), 1700)
    return () => clearTimeout(t)
  }, [navigate, onboarded, user])
  return (
    <div className="flex h-full flex-col items-center justify-center bg-blush">
      <div className="animate-pop">
        <Bouquet blooms={PRODUCT_BY_ID['blush-whisper'].blooms} wrapId="ivory-satin" fillers={['babys-breath']} className="h-40 w-40" />
      </div>
      <Logo className="mt-4 text-5xl animate-fade-up" />
      <p className="mt-2 font-display italic text-mauve-soft animate-fade-up [animation-delay:200ms]">Make Every Moment Bloom.</p>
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
        <div className="grid h-72 w-72 place-items-center rounded-full bg-blush">
          <Bouquet blooms={p.blooms} wrapId={p.wrap} fillers={p.fillers} className="h-56 w-56" />
        </div>
        <h1 className="mt-10 text-center font-display text-[28px] leading-tight">{s.title}</h1>
        <p className="mt-3 text-center text-[15px] leading-relaxed text-mauve-soft">{s.desc}</p>
      </div>
      <div className="px-6 pb-8">
        <div className="mb-6 flex justify-center gap-2" aria-label={`Slide ${i + 1} dari ${slides.length}`}>
          {slides.map((_, j) => (
            <span key={j} className={`h-2 rounded-full transition-all ${j === i ? 'w-7 bg-mauve' : 'w-2 bg-dusty'}`} />
          ))}
        </div>
        <Button full onClick={() => (i < slides.length - 1 ? setI(i + 1) : finish())}>
          {i < slides.length - 1 ? 'Lanjut' : 'Mulai'}
        </Button>
      </div>
    </div>
  )
}

export function Login() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()
  const login = useStore((s) => s.login)

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (mode === 'register' && !form.name.trim()) err.name = 'Nama wajib diisi'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Format email belum benar'
    if (form.password.length < 6) err.password = 'Minimal 6 karakter'
    setErrors(err)
    if (Object.keys(err).length) return
    const name = mode === 'register' ? form.name.trim() : form.email.split('@')[0]
    // Simulasi: password tidak pernah disimpan.
    login({ name: name.charAt(0).toUpperCase() + name.slice(1), email: form.email })
    navigate('/home', { replace: true })
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="scroll-area flex h-full flex-col overflow-y-auto bg-ivory px-6 pb-8 pt-10">
      <Logo className="text-3xl" />
      <h1 className="mt-6 font-display text-3xl">{mode === 'login' ? 'Selamat datang kembali' : 'Buat akun baru'}</h1>
      <p className="mt-2 text-sm text-mauve-soft">Masuk untuk menyimpan wishlist, momen, dan riwayat pesanan.</p>
      <div className="mt-3"><SimBadge>Login simulasi · gunakan data dummy</SimBadge></div>

      <div className="mt-6 grid grid-cols-2 rounded-full bg-blush p-1" role="tablist">
        {[['login', 'Masuk'], ['register', 'Daftar']].map(([m, l]) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErrors({}) }}
            className={`h-10 rounded-full text-sm font-medium transition-colors ${mode === m ? 'bg-white shadow-sm' : 'text-mauve-soft'}`}>
            {l}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {mode === 'register' && (
          <Field label="Nama" error={errors.name}>
            <input className={inputCls} value={form.name} onChange={set('name')} placeholder="Nama panggilan" autoComplete="off" />
          </Field>
        )}
        <Field label="Email" error={errors.email}>
          <input className={inputCls} type="email" value={form.email} onChange={set('email')} placeholder="nama@contoh.com" autoComplete="off" />
        </Field>
        <Field label="Password" error={errors.password} hint="Tidak disimpan. Hanya untuk simulasi alur.">
          <input className={inputCls} type="password" value={form.password} onChange={set('password')} placeholder="••••••" autoComplete="new-password" />
        </Field>
        <Button full type="submit" className="!mt-6">{mode === 'login' ? 'Masuk' : 'Daftar'}</Button>
      </form>
      <button onClick={() => { login({ name: 'Bloomers', email: '', guest: true }); navigate('/home', { replace: true }) }}
        className="mt-4 h-11 text-sm font-medium text-mauve-soft underline-offset-4 hover:underline">
        Lanjut sebagai tamu
      </button>
    </div>
  )
}
