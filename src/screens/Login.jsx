import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, X } from 'lucide-react'
import { Button, Field, inputCls } from '../components/ui'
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
  return account ? children : <Navigate to="/login" replace state={{ from: pathname + search }} />
}

export function RequireOwner({ children }) {
  return useOwner() ? children : <Navigate to="/login?role=owner" replace />
}

function Password({ label, error, hint, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <Field label={label} error={error} hint={hint}>
      <span className="relative block">
        <input className={`${inputCls} pr-12`} type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute right-1 top-0.5 grid h-11 w-11 place-items-center">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </span>
    </Field>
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
  return (
    <div className="scroll-area flex h-full flex-col overflow-y-auto bg-ivory px-6 pb-8 pt-4">
      <div className="flex items-center justify-between"><Logo className="text-2xl" /><button onClick={() => navigate('/home', { replace: true })} aria-label="Tutup" className="-mr-2 grid h-11 w-11 place-items-center rounded-full hover:bg-blush"><X size={22} /></button></div>
      <h1 className="mt-6 font-display text-3xl">{title}</h1>
      {mode === 'register' && role === 'owner' && !hasOwner && <p className="mt-2 text-sm text-mauve-soft">Akun pemilik toko. Toko ini hanya punya satu akun pemilik.</p>}
      {mode === 'login' && from !== '/home' && <p className="mt-4 text-sm text-mauve-soft">Masuk dulu untuk melanjutkan.</p>}
      {mode === 'reset' && <p className="mt-3 rounded-2xl bg-sage-soft p-4 text-sm">Email simulasi. Kode kamu: <b className="tabular-nums">{code}</b></p>}
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        {mode === 'register' && <Field label="Nama" error={errors.name}><input className={inputCls} value={form.name} onChange={set('name')} maxLength={30} autoComplete="name" /></Field>}
        {mode !== 'reset' && <Field label="Email" error={errors.email}><input className={inputCls} type="email" value={form.email} onChange={set('email')} placeholder="nama@contoh.com" autoComplete="username" /></Field>}
        {mode === 'reset' && <Field label="Kode" error={errors.code}><input className={inputCls} inputMode="numeric" maxLength={6} value={form.code} onChange={set('code')} autoComplete="one-time-code" /></Field>}
        {mode !== 'forgot' && <Password label="Password" error={errors.password} hint={mode === 'login' ? undefined : 'Minimal 8 karakter, ada huruf dan angka'} value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />}
        {(mode === 'register' || mode === 'reset') && <Password label="Ulangi password" error={errors.again} value={form.again} onChange={set('again')} autoComplete="new-password" />}
        {mode === 'login' && <div className="!-mt-0.5 flex justify-end"><button type="button" onClick={() => go('forgot')} className="-mr-1 h-11 px-1 text-sm font-medium text-berry">Lupa password?</button></div>}
        {errors.form && <p role="alert" className="rounded-2xl bg-blush p-3 text-sm text-[#8F2439]">{errors.form}</p>}
        <Button full type="submit" disabled={busy}>{busy ? 'Memproses…' : action}</Button>
      </form>
      <p className="mt-3 text-center text-sm text-mauve-soft">
        {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
        <button onClick={() => go(mode === 'login' ? 'register' : 'login')} className="h-11 px-1.5 text-sm font-medium text-berry">{mode === 'login' ? 'Daftar' : 'Masuk'}</button>
      </p>
      {mode === 'register' && !hasOwner && <button onClick={() => setRole(role === 'owner' ? 'customer' : 'owner')} className="mx-auto mb-2 block h-11 px-2 text-sm font-medium text-berry">{role === 'owner' ? 'Daftar sebagai pelanggan' : 'Daftarkan toko (pemilik)'}</button>}
      {mode === 'login' && (
        <section className="mt-3 border-t border-line pt-5">
          <p className="mb-3 text-center text-sm text-mauve-soft">Cuma mau lihat-lihat? Tidak perlu daftar.</p>
          {demo
            ? <><p className="mb-2 text-center text-sm font-medium">Masuk sebagai</p><DemoButtons /></>
            : <Button variant="secondary" full onClick={() => setDemo(true)}>Coba akun demo</Button>}
        </section>
      )}
      {mode === 'register' && <p className="text-center text-xs text-mauve-soft">Akun hanya tersimpan di browser ini. Jangan pakai password akun aslimu.</p>}
    </div>
  )
}
