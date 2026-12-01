import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, SearchX, X } from 'lucide-react'
import { Screen, CartButton } from '../components/layout'
import { BottomSheet, Button, Chip, EmptyState } from '../components/ui'
import ProductCard from '../components/ProductCard'
import MenuIcon from '../components/MenuIcon'
import { DEPTS, DEPT_BY_ID } from '../data/shop'
import { COLORS, FLOWER_BY_ID, FLOWER_TYPES, PRODUCTS, onSale, productColors, productFlowers } from '../data/catalog'

const PRICE_RANGES = [
  { id: 'lt100', label: '< Rp100rb', test: (p) => p < 100000 },
  { id: '100-200', label: 'Rp100–200rb', test: (p) => p >= 100000 && p <= 200000 },
  { id: '200-300', label: 'Rp200–300rb', test: (p) => p > 200000 && p <= 300000 },
  { id: 'gt300', label: '> Rp300rb', test: (p) => p > 300000 },
]
const SORTS = [
  { id: 'popular', label: 'Terpopuler', fn: (a, b) => b.reviews - a.reviews },
  { id: 'price-asc', label: 'Harga terendah', fn: (a, b) => a.price - b.price },
  { id: 'price-desc', label: 'Harga tertinggi', fn: (a, b) => b.price - a.price },
  { id: 'rating', label: 'Rating tertinggi', fn: (a, b) => b.rating - a.rating },
]

function searchText(p) {
  return [
    p.name, p.description, DEPT_BY_ID[p.dept].title, p.sub, DEPT_BY_ID[p.dept].subs.find(([s]) => s === p.sub)[1], ...(p.includes || []),
    ...productFlowers(p).map((f) => FLOWER_BY_ID[f].name + ' ' + f),
    ...productColors(p).map((c) => COLORS[c].name + ' ' + c),
  ].join(' ').toLowerCase()
}

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [sheet, setSheet] = useState(false)
  const sub = params.get('category') || params.get('sub') || ''
  const dept = params.get('dept') || (params.get('category') ? 'flowers' : '')
  const [filters, setFilters] = useState({ flowers: [], colors: [], price: '', sort: params.get('sort') || 'popular' })
  const [draft, setDraft] = useState(filters)

  const go = (d, s = '') => {
    if (d && d !== 'flowers') setFilters((f) => ({ ...f, flowers: [] }))
    setParams({ ...(d && { dept: d }), ...(s && { sub: s }) }, { replace: true })
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const terms = q.split(/\s+/).filter(Boolean)
    const range = PRICE_RANGES.find((r) => r.id === filters.price)
    return onSale().filter((p) => {
      if (dept && p.dept !== dept) return false
      if (sub && p.sub !== sub) return false
      if (terms.length) {
        const t = searchText(p)
        if (!terms.every((term) => t.includes(term))) return false
      }
      if (filters.flowers.length && !filters.flowers.some((f) => productFlowers(p).includes(f))) return false
      if (filters.colors.length && !filters.colors.some((c) => productColors(p).includes(c))) return false
      if (range && !range.test(p.price)) return false
      return true
    }).sort(SORTS.find((s) => s.id === filters.sort).fn)
  }, [query, dept, sub, filters])

  const activeCount = filters.flowers.length + filters.colors.length + (filters.price ? 1 : 0)
  const toggle = (key, v) => setDraft({ ...draft, [key]: draft[key].includes(v) ? draft[key].filter((x) => x !== v) : [...draft[key], v] })
  const resetAll = () => {
    const clean = { flowers: [], colors: [], price: '', sort: 'popular' }
    setFilters(clean)
    setDraft(clean)
    setQuery('')
    go('')
  }

  return (
    <Screen nav>
      <div className="sticky top-0 z-10 bg-ivory px-5 pb-3 pt-5">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl">Explore</h1>
          <CartButton />
        </div>
        <div className="mt-3 flex gap-2">
          <div className="flex h-12 flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 focus-within:border-dusty">
            <Search size={18} className="text-mauve-soft" />
            <input
              autoFocus={params.get('focus') === '1'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mawar, vas, lilin, kado…"
              className="min-w-0 flex-1 bg-transparent text-base placeholder:text-mauve-soft/60 focus:outline-none"
              aria-label="Cari produk"
            />
            {query && <button onClick={() => setQuery('')} aria-label="Hapus pencarian"><X size={16} /></button>}
          </div>
          <button onClick={() => { setDraft(filters); setSheet(true) }} className="relative grid h-12 w-12 place-items-center rounded-full bg-mauve text-white" aria-label="Filter">
            <SlidersHorizontal size={18} />
            {activeCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-dusty text-xs font-bold text-mauve-ink">{activeCount}</span>}
          </button>
        </div>
      </div>
      <div className="px-5 pb-4">
        <div className="grid grid-cols-5 items-start gap-1 rounded-[28px] bg-white px-1 py-4">
          {DEPTS.map((d) => <button key={d.id} aria-pressed={dept === d.id} onClick={() => go(dept === d.id ? '' : d.id)} className="group"><MenuIcon id={d.id} label={d.name} bg={d.bg} active={dept === d.id} /></button>)}
        </div>
        {dept && <div className="mt-4 grid grid-cols-4 items-start gap-1">{DEPT_BY_ID[dept].subs.map(([id, l]) => <button key={id} aria-pressed={sub === id} onClick={() => go(dept, sub === id ? '' : id)} className="group"><MenuIcon id={id} label={l} bg={DEPT_BY_ID[dept].bg} active={sub === id} /></button>)}</div>}
      </div>

      <div className="px-5 pb-8">
        <p className="mb-3 text-sm text-mauve-soft" aria-live="polite">
          {results.length} produk · {SORTS.find((s) => s.id === filters.sort).label}
        </p>
        {results.length ? (
          <div className="grid grid-cols-2 gap-3">{results.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <EmptyState icon={SearchX} title="Belum ada yang cocok" desc="Coba kata kunci lain atau kurangi filter yang dipilih."
            action={<Button variant="secondary" onClick={resetAll}>Reset pencarian</Button>} />
        )}
      </div>

      <BottomSheet open={sheet} title="Filter & urutkan" onClose={() => setSheet(false)}
        footer={<div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDraft({ flowers: [], colors: [], price: '', sort: 'popular' })}>Reset</Button>
          <Button className="flex-1" onClick={() => { setFilters(draft); setSheet(false) }}>Terapkan</Button>
        </div>}>
        <h4 className="mb-2 mt-2 font-display text-lg">Urutkan</h4>
        <div className="flex flex-wrap gap-2">{SORTS.map((s) => <Chip key={s.id} active={draft.sort === s.id} onClick={() => setDraft({ ...draft, sort: s.id })}>{s.label}</Chip>)}</div>
        {(!dept || dept === 'flowers') && <><h4 className="mb-2 mt-5 font-display text-lg">Jenis bunga</h4>
        <div className="flex flex-wrap gap-2">{FLOWER_TYPES.map((f) => <Chip key={f.id} active={draft.flowers.includes(f.id)} onClick={() => toggle('flowers', f.id)}>{f.name}</Chip>)}</div></>}
        <h4 className="mb-2 mt-5 font-display text-lg">Warna</h4>
        <div className="flex flex-wrap gap-2">
          {Object.entries(COLORS).map(([id, c]) => (
            <Chip key={id} active={draft.colors.includes(id)} onClick={() => toggle('colors', id)}>
              <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ background: c.hex }} />{c.name}
            </Chip>
          ))}
        </div>
        <h4 className="mb-2 mt-5 font-display text-lg">Harga</h4>
        <div className="flex flex-wrap gap-2">
          {PRICE_RANGES.map((r) => <Chip key={r.id} active={draft.price === r.id} onClick={() => setDraft({ ...draft, price: draft.price === r.id ? '' : r.id })}>{r.label}</Chip>)}
        </div>
      </BottomSheet>
    </Screen>
  )
}
