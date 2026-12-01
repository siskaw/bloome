import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Gift } from 'lucide-react'
import { CartButton, Header, Screen } from '../components/layout'
import { Button, Chip, EmptyState, SectionTitle } from '../components/ui'
import ProductCard, { Arch } from '../components/ProductCard'
import MenuIcon from '../components/MenuIcon'
import { onSale, PRODUCT_BY_ID } from '../data/catalog'
import { DEPT_BY_ID, RECIPIENTS } from '../data/shop'
import { rupiah } from '../lib/format'

function GiftFinder() {
  const [who, setWho] = useState('partner')
  const [max, setMax] = useState(0)
  const found = onSale().filter((p) => p.recipients.includes(who) && (!max || p.price <= max)).sort((a, b) => b.rating - a.rating).slice(0, 8)
  return (
    <section className="mt-8" aria-label="Pencari kado">
      <div className="px-5"><SectionTitle title="Kado ini buat siapa?" /></div>
      <div className="flex flex-wrap gap-2 px-5">{RECIPIENTS.map(([id, l]) => <Chip key={id} active={who === id} onClick={() => setWho(id)}>{l}</Chip>)}</div>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-line px-5 pt-3">
        {[0, 50000, 100000, 200000].map((m) => <Chip key={m} active={max === m} onClick={() => setMax(m)}>{m ? `≤ ${rupiah(m)}` : 'Semua harga'}</Chip>)}
      </div>
      {found.length ? (
        <div className="grid grid-cols-2 gap-3 mt-4 px-5 pb-1">{found.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : <EmptyState icon={Gift} title="Belum ada yang pas" desc="Coba naikkan batas harganya." action={<Button variant="secondary" onClick={() => setMax(0)}>Semua harga</Button>} />}
    </section>
  )
}

export default function Shop() {
  const { dept } = useParams()
  return <Department key={dept} d={DEPT_BY_ID[dept]} />
}

function Department({ d }) {
  const navigate = useNavigate()
  const [sub, setSub] = useState('')
  if (!d) return <Navigate to="/explore" replace />
  const all = onSale().filter((p) => p.dept === d.id)
  const list = sub ? all.filter((p) => p.sub === sub) : all
  return (
    <Screen nav header={<Header title={d.title} right={<CartButton />} />}>
      <div className="mx-5 flex h-48 overflow-hidden rounded-[32px]" style={{ background: d.deep }}>
        <div className="flex w-[52%] flex-col justify-center pl-6"><p className="font-display text-2xl leading-tight">{d.desc}</p><p className="mt-2 text-sm">{all.length} produk</p></div>
        <Arch item={PRODUCT_BY_ID[d.hero]} className="flex-1 rounded-tl-full" />
      </div>
      <div className="mt-5 grid grid-cols-4 items-start gap-2 px-5">
        {d.subs.map(([id, l]) => (
          <button key={id} onClick={() => setSub(sub === id ? '' : id)} aria-pressed={sub === id} className="group">
            <MenuIcon id={id} label={l} bg={d.bg} active={sub === id} />
          </button>
        ))}
      </div>
      {d.id === 'gift' && !sub && <GiftFinder />}
      <section className="mt-8 px-5 pb-8">
        <SectionTitle title={sub ? d.subs.find(([s]) => s === sub)[1] : 'Semua koleksi'} action={sub ? 'Tampilkan semua' : undefined} onAction={() => setSub('')} />
        <div className="grid grid-cols-2 gap-3">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        {d.id === 'diy' && (
          <div className="mt-8 rounded-[28px] bg-mauve p-6 text-white">
            <p className="font-display text-xl">Mau dirangkaikan saja?</p>
            <p className="mt-1 text-sm text-white/80">Pilih bunganya, kami yang merangkai.</p>
            <Button size="sm" className="mt-4" onClick={() => navigate('/byo')}>Bloom Your Own</Button>
          </div>
        )}
        {d.id === 'flowers' && <Link to="/shop/vase" className="mt-8 block rounded-[28px] bg-sage-soft p-5 text-sm">Lengkapi dengan <b>vas yang cocok</b> →</Link>}
      </section>
    </Screen>
  )
}
