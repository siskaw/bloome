import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wallet } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, Chip, EmptyState, Field } from '../components/ui'
import ProductCard from '../components/ProductCard'
import { CATEGORIES, PRODUCTS } from '../data/catalog'
import { rupiah } from '../lib/format'

const PRESETS = [100000, 150000, 250000, 500000]

export default function Budget() {
  const navigate = useNavigate()
  const [raw, setRaw] = useState('')
  const [category, setCategory] = useState('')
  const [budget, setBudget] = useState(null)
  const [error, setError] = useState('')

  const value = Number(raw.replace(/\D/g, ''))
  const submit = (v = value) => {
    if (!v || v < 10000) return setError('Masukkan anggaran minimal Rp10.000')
    setError('')
    setRaw(v.toLocaleString('id-ID'))
    setBudget(v)
  }
  // Business rule: hanya produk dengan harga <= anggaran, diurutkan yang paling mendekati anggaran.
  const results = budget
    ? PRODUCTS.filter((p) => p.price <= budget && (!category || p.category === category)).sort((a, b) => b.price - a.price)
    : []

  return (
    <Screen header={<Header title="Bloom on Budget" />}>
      <div className="px-5 pb-8">
        <div className="rounded-[28px] bg-sage-soft p-5">
          <p className="font-display text-xl text-[#3F4A36]">Berapa anggaranmu?</p>
          <p className="mt-1 text-sm text-[#55624A]">Kami tampilkan bouquet yang harganya tidak melebihi anggaran.</p>
          <form className="mt-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
            <Field label="Anggaran (Rp)" error={error}>
              <div className="flex h-14 items-center rounded-2xl border border-line bg-white px-4 focus-within:border-dusty">
                <span className="mr-2 font-bold">Rp</span>
                <input inputMode="numeric" value={raw} placeholder="150.000"
                  onChange={(e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 9); setRaw(d ? Number(d).toLocaleString('id-ID') : ''); setError('') }}
                  className="min-w-0 flex-1 bg-transparent text-lg font-bold tabular-nums focus:outline-none" aria-label="Anggaran dalam rupiah" />
              </div>
            </Field>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((p) => <Chip key={p} active={budget === p} type="button" onClick={() => submit(p)}>{rupiah(p)}</Chip>)}
            </div>
            <Button full variant="dark" className="mt-4" type="submit">Lihat rekomendasi</Button>
          </form>
        </div>

        {budget && (
          <section className="mt-6 animate-fade-up">
            <div className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5">
              <Chip active={!category} onClick={() => setCategory('')}>Semua momen</Chip>
              {CATEGORIES.map((c) => <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</Chip>)}
            </div>
            {results.length ? (
              <>
                <p className="mb-3 text-sm text-mauve-soft" aria-live="polite">
                  {results.length} bouquet ≤ <b className="text-mauve">{rupiah(budget)}</b>, mulai dari yang paling mendekati anggaran.
                </p>
                <div className="grid grid-cols-2 gap-3">{results.map((p) => <ProductCard key={p.id} product={p} />)}</div>
                <button onClick={() => navigate('/byo')} className="mt-5 w-full rounded-2xl bg-blush p-4 text-left text-sm">
                  Atau rangkai sendiri di <b className="font-medium">Bloom Your Own</b>, harga terlihat di setiap langkah →
                </button>
              </>
            ) : (
              <EmptyState icon={Wallet} title="Belum ada di rentang ini"
                desc={`Produk dengan harga sampai ${rupiah(budget)} belum tersedia${category ? ' untuk kategori ini' : ''}. Coba ubah anggaran atau kategori.`}
                action={<Button variant="secondary" onClick={() => { setBudget(null); setRaw('') }}>Ubah anggaran</Button>} />
            )}
          </section>
        )}
      </div>
    </Screen>
  )
}
