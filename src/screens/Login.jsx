import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarHeart, ChevronLeft, ClipboardList, Eye, EyeOff, MessageCircle, ShoppingBag, Sparkles, Store, X } from 'lucide-react'
import { CartButton, Header, Screen } from '../components/layout'
import { Button } from '../components/ui'
import DemoButtons from '../components/DemoButtons'
import { Logo } from './Intro'
import { useAccount, useOwner, useStore } from '../store'
import { emailError, hashPassword, newSalt, normalizeEmail, passwordError } from '../lib/auth'

const COPY = {
  login: ['Masuk ke BLOOMÉ', 'Masuk'],
  register: ['Buat akun', 'Daftar'],
  forgot: ['Lupa password', 'Kirim kode'],
  reset: ['Password baru', 'Simpan password'],
}

// Halaman yang butuh akun. Setelah masuk, pengguna kembali ke halaman tujuannya.
export function RequireAuth({ children }) {
  const account = useAccount()
  const { pathname, search } = useLocation()
  const owner = useOwner()
  if (owner) return <Navigate to="/owner" replace />
  if (account) return children
  const gate = GATES.find((g) => pathname.startsWith(g.path))
  return gate ? <GuestGate {...gate} from={pathname + search} /> : <Navigate to="/login" replace state={{ from: pathname + search }} />
}

// Halaman yang tamu buka dari menu: tampil rapi di dalam aplikasi, bukan dilempar ke form masuk.
const GATES = [
  { path: '/orders', title: 'Pesanan Saya', icon: ClipboardList, nav: true, text: 'Masuk untuk melihat status pesanan, membayar, dan melacak pengiriman.' },
  { path: '/chat', title: 'Pesan', icon: MessageCircle, text: 'Masuk untuk bertanya langsung ke toko tentang produk atau pesananmu.' },
  { path: '/moments', title: 'Bloom Moments', icon: CalendarHeart, text: 'Masuk untuk menyimpan tanggal spesial dan mendapat pengingat sebelum harinya.' },
]

function GuestGate({ title, icon: Icon, text, nav, from }) {
  const navigate = useNavigate()
  return (
    <Screen nav={nav} header={<Header title={title} back={!nav} right={nav ? <CartButton /> : undefined} />}>
      <div className="flex min-h-full flex-col items-center justify-center px-8 pb-10 text-center animate-fade-up">
        <div className="mb-5 grid h-24 w-24 place-items-center rounded-full bg-blush"><Icon size={36} className="text-berry" strokeWidth={1.5} /></div>
        <h2 className="font-display text-lg">Kamu belum masuk</h2>
        <p className="mt-2 text-sm leading-relaxed text-mauve-soft">{text}</p>
        <div className="mt-6 grid w-full max-w-[260px] grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => navigate('/login?mode=register', { state: { from } })}>Daftar</Button>
          <Button onClick={() => navigate('/login', { state: { from } })}>Masuk</Button>
        </div>
      </div>
    </Screen>
  )
}

export function RequireOwner({ children }) {
  return useOwner() ? children : <Navigate to="/login?role=owner" replace />
}

const boxCls = 'w-full h-12 rounded-xl border border-line bg-white px-4 text-sm text-mauve placeholder:text-mauve-soft/70 focus:border-dusty focus:outline-none focus:ring-2 focus:ring-blush'

// Kolom ringkas ala aplikasi: label jadi placeholder, tetap terbaca pembaca layar.
function Box({ label, error, hint, children }) {
  return (
    <label className="block" data-error={!!error}>
      <span className="sr-only">{label}</span>
      {children}
      {error ? <span className="mt-1 block px-1 text-xs text-[#B03A4E]">{error}</span> : hint && <span className="mt-1 block px-1 text-xs text-mauve-soft">{hint}</span>}
    </label>
  )
}

function Password({ label, error, hint, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <Box label={label} error={error} hint={hint}>
      <span className="relative block">
        <input className={`${boxCls} pr-12`} type={show ? 'text' : 'password'} placeholder={label} value={value} onChange={onChange} autoComplete={autoComplete} />
        {value && <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute right-0.5 top-0.5 grid h-11 w-11 place-items-center text-mauve-soft">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
      </span>
    </Box>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const account = useAccount()
  const from = useLocation().state?.from || '/home'
  const [params] = useSearchParams()
  const isOwner = useOwner()
  const [role, setRole] = useState(params.get('role') === 'owner' ? 'owner' : 'customer')
  const hasOwner = useStore((s) => Object.values(s.accounts).some((a) => a.role === 'owner' && !a.demo))
  const [demo, setDemo] = useState(false)
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login')
  const [form, setForm] = useState({ name: '', email: '', password: '', again: '', code: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState('')
  const [fails, setFails] = useState(0)
  const { registerAccount, signIn, setPassword, showToast } = useStore.getState()

  if (account) return <Navigate to={isOwner ? '/owner' : from} replace />

  const go = (m) => { setMode(m); setErrors({}); setForm({ ...form, password: '', again: '', code: '' }) }
  const set = (k) => (e) => { setErrors({ ...errors, [k]: undefined, form: undefined }); setForm({ ...form, [k]: e.target.value }) }

  const run = async () => {
    const email = normalizeEmail(form.email)
    const accounts = useStore.getState().accounts
    const any = Object.hasOwn(accounts, email) ? accounts[email] : null
    const found = any && !any.demo ? any : null
    const er = {}
    if (mode !== 'reset') er.email = emailError(email)
    if (mode === 'register') {
      if (!form.name.trim()) er.name = 'Nama wajib diisi'
      if (any) er.email = 'Email sudah terdaftar. Silakan masuk.'
    }
    if (mode === 'login' && !form.password) er.password = 'Masukkan password'
    if (mode === 'reset' && form.code.trim() !== code) er.code = 'Kode tidak cocok'
    if (mode === 'register' || mode === 'reset') {
      er.password = passwordError(form.password)
      if (form.again !== form.password) er.again = 'Password tidak sama'
    }
    if (mode === 'forgot' && !er.email && !found) er.email = 'Email belum terdaftar'
    if (Object.values(er).some(Boolean)) return setErrors(er)

    if (mode === 'forgot') {
      setCode(String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)))
      return go('reset')
    }
    if (mode === 'login') {
      if (fails >= 5) return setErrors({ form: 'Terlalu banyak percobaan. Gunakan Lupa password.' })
      const hash = await hashPassword(form.password, found?.salt || 'x')
      if (!found || hash !== found.hash) {
        setFails(fails + 1)
        return setErrors({ form: 'Email atau password salah' })
      }
      signIn(email)
      return showToast(`Selamat datang, ${found.name}`)
    }
    const salt = newSalt()
    const hash = await hashPassword(form.password, salt)
    if (mode === 'register') {
      registerAccount(email, { name: form.name.trim(), salt, hash, role: role === 'owner' && !hasOwner ? 'owner' : 'customer' })
      return showToast('Akun berhasil dibuat')
    }
    setPassword(email, { salt, hash })
    setFails(0)
    go('login')
    showToast('Password diganti. Silakan masuk.')
  }
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try { await run() } catch (x) { setErrors({ form: x.message }) }
    setBusy(false)
  }

  const [title, action] = COPY[mode]
  const intro = {
    login: from !== '/home' ? 'Masuk dulu untuk melanjutkan.' : '',
    register: role === 'owner' ? 'Daftarkan tokomu. Toko ini hanya punya satu akun pemilik.' : 'Daftar untuk merangkai dan mengirim bunga ke orang tersayang.',
    forgot: 'Masukkan email akunmu. Kami kirim kode untuk membuat password baru.',
    reset: '',
  }[mode]
  return (
    <div className="flex h-full flex-col bg-ivory">
      <div className="flex shrink-0 justify-between px-3 pt-2">
        {mode === 'forgot' || mode === 'reset'
          ? <button onClick={() => go('login')} aria-label="Kembali" className="grid h-11 w-11 place-items-center rounded-full hover:bg-blush"><ChevronLeft size={22} /></button>
          : <span />}
        <button onClick={() => navigate('/home', { replace: true })} aria-label="Tutup" className="grid h-11 w-11 place-items-center rounded-full hover:bg-blush"><X size={22} /></button>
      </div>
      <div className="scroll-area flex min-h-0 flex-1 flex-col overflow-y-auto px-8">
        <div className="my-auto py-6 [@media(max-height:680px)]:py-3">
          <div className="text-center">
            <Logo className="text-[40px] leading-none [@media(max-height:680px)]:text-[32px]" />
            <p className="mt-2 font-display text-sm italic text-mauve-soft">Make Every Moment Bloom.</p>
          </div>
          <h1 className={mode === 'login' ? 'sr-only' : 'mt-7 text-center font-display text-lg [@media(max-height:680px)]:mt-4'}>{title}</h1>
          {intro && <p className={`${mode === 'login' ? 'mt-7 [@media(max-height:680px)]:mt-4' : 'mt-1.5'} text-center text-sm leading-relaxed text-mauve-soft`}>{intro}</p>}
          {mode === 'reset' && <p className="mt-4 rounded-xl bg-sage-soft p-3 text-center text-sm">Email simulasi. Kode kamu: <b className="tabular-nums">{code}</b></p>}
          <form onSubmit={submit} className="mt-6 space-y-2.5 [@media(max-height:680px)]:mt-4" noValidate>
            {mode === 'register' && <Box label="Nama lengkap" error={errors.name}><input className={boxCls} placeholder="Nama lengkap" value={form.name} onChange={set('name')} maxLength={30} autoComplete="name" /></Box>}
            {mode !== 'reset' && <Box label="Email" error={errors.email}><input className={boxCls} type="email" placeholder="Email" value={form.email} onChange={set('email')} autoComplete="username" /></Box>}
            {mode === 'reset' && <Box label="Kode 6 angka" error={errors.code}><input className={boxCls} inputMode="numeric" maxLength={6} placeholder="Kode 6 angka" value={form.code} onChange={set('code')} autoComplete="one-time-code" /></Box>}
            {mode !== 'forgot' && <Password label={mode === 'reset' ? 'Password baru' : 'Password'} error={errors.password} hint={mode === 'login' ? undefined : 'Minimal 8 karakter, ada huruf dan angka'} value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />}
            {(mode === 'register' || mode === 'reset') && <Password label="Ulangi password" error={errors.again} value={form.again} onChange={set('again')} autoComplete="new-password" />}
            {errors.form && <p role="alert" className="rounded-xl bg-blush p-3 text-center text-sm text-[#8F2439]">{errors.form}</p>}
            <div className="pt-2"><Button full type="submit" disabled={busy}>{busy ? 'Memproses…' : action}</Button></div>
          </form>
          {mode === 'login' && <button onClick={() => go('forgot')} className="mx-auto mt-2 block h-11 px-2 text-sm font-medium text-berry [@media(max-height:680px)]:mt-0">Lupa password?</button>}
          {mode === 'register' && <p className="mt-4 text-center text-xs leading-relaxed text-mauve-soft">Akun hanya tersimpan di browser ini. Jangan pakai password akun aslimu.</p>}
          {(mode === 'login' || (mode === 'register' && !hasOwner)) && (
            <div className="mt-4 flex items-center gap-4 [@media(max-height:680px)]:mt-1 text-xs font-medium uppercase tracking-widest text-mauve-soft"><span className="h-px flex-1 bg-line" />atau<span className="h-px flex-1 bg-line" /></div>
          )}
          {mode === 'login' && (demo
            ? <div className="mt-4"><p className="mb-2.5 text-center text-sm text-mauve-soft">Masuk ke akun demo sebagai</p><DemoButtons /></div>
            : <button onClick={() => setDemo(true)} className="mx-auto mt-2 flex h-11 items-center gap-2 px-2 text-sm font-medium text-berry"><Sparkles size={16} />Coba akun demo tanpa daftar</button>)}
          {mode === 'register' && !hasOwner && <button onClick={() => setRole(role === 'owner' ? 'customer' : 'owner')} className="mx-auto mt-2 flex h-11 items-center gap-2 px-2 text-sm font-medium text-berry">{role === 'owner' ? <ShoppingBag size={16} /> : <Store size={16} />}{role === 'owner' ? 'Daftar sebagai pelanggan' : 'Daftarkan toko sebagai pemilik'}</button>}
        </div>
      </div>
      {(mode === 'login' || mode === 'register') && (
        <p className="shrink-0 border-t border-line pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-sm text-mauve-soft">
          {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
          <button onClick={() => go(mode === 'login' ? 'register' : 'login')} className="h-11 px-1.5 text-sm font-semibold text-berry">{mode === 'login' ? 'Daftar' : 'Masuk'}</button>
        </p>
      )}
    </div>
  )
}
