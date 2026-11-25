import { Link, useNavigate } from 'react-router-dom'
import { Bell, Cake, CalendarHeart, GraduationCap, Heart, Palette, Search, Sparkles, Truck, Wallet } from 'lucide-react'
import { Screen, CartButton } from '../components/layout'
import { SectionTitle, Button } from '../components/ui'
import ProductCard from '../components/ProductCard'
import Bouquet from '../components/Bouquet'
import { Logo } from './Intro'
import { useStore } from '../store'
import { CATEGORIES, OCCASIONS, PRODUCTS, PRODUCT_BY_ID } from '../data/catalog'
import { countdownLabel, daysUntil, nextOccurrence } from '../lib/format'

export const categoryIcons = { cake: Cake, graduation: GraduationCap, heart: Heart, sparkles: Sparkles }

const shortcuts = [
  { to: '/byo', label: 'Bloom Your Own', icon: Palette, bg: 'bg-blush' },
  { to: '/budget', label: 'Bloom on Budget', icon: Wallet, bg: 'bg-sage-soft' },
  { to: '/moments', label: 'Bloom Moments', icon: CalendarHeart, bg: 'bg-[#F6EADF]' },
  { to: '/orders', label: 'Lacak Pesanan', icon: Truck, bg: 'bg-white' },
]

export default function Home() {
  const navigate = useNavigate()
  const user = useStore((s) => s.user)
  const moments = useStore((s) => s.moments)
  const orders = useStore((s) => s.orders)
  const hero = PRODUCT_BY_ID['tulip-garden']
  const bestSellers = PRODUCTS.filter((p) => p.bestSeller)
  const recommended = PRODUCTS.filter((p) => !p.bestSeller).slice(0, 4)

  const upcoming = moments
    .map((m) => ({ ...m, next: nextOccurrence(m.date, m.yearly) }))
    .map((m) => ({ ...m, days: daysUntil(m.next) }))
    .filter((m) => m.days >= 0 && m.days <= 30)
    .sort((a, b) => a.days - b.days)[0]
  const activeOrder = orders.find((o) => o.stage < 3)

  return (
    <Screen nav>
      <div className="flex items-center justify-between px-5 pb-2 pt-5">
        <div>
          <p className="text-sm text-mauve-soft">Halo, {user?.name || 'Bloomers'} 👋</p>
          <Logo className="text-[26px]" />
        </div>
        <div className="flex items-center gap-2">
          <CartButton />
          <Link to="/profile" className="grid h-11 w-11 place-items-center rounded-full bg-dusty font-display text-lg text-mauve-ink" aria-label="Profil">
            {(user?.name || 'B').charAt(0)}
          </Link>
        </div>
      </div>

      <div className="px-5">
        <button onClick={() => navigate('/explore?focus=1')} className="flex h-12 w-full items-center gap-3 rounded-full border border-line bg-white px-4 text-left text-[15px] text-mauve-soft">
          <Search size={18} /> Cari bouquet, bunga, atau warna…
        </button>
      </div>

      {/* Hero */}
      <div className="mx-5 mt-5 flex overflow-hidden rounded-[28px] bg-blush">
        <div className="flex-1 py-6 pl-5">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-mauve-soft">New Season</p>
          <h2 className="mt-1 font-display text-2xl leading-tight">Make every moment bloom.</h2>
          <Button size="sm" variant="dark" className="mt-4" onClick={() => navigate('/explore')}>Explore Collection</Button>
        </div>
        <Bouquet blooms={hero.blooms} wrapId={hero.wrap} className="-mb-3 h-44 w-36 shrink-0 self-end" />
      </div>

      {activeOrder && (
        <Link to={`/order/${activeOrder.id}`} className="mx-5 mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-sage-soft text-sage-dark"><Truck size={18} /></span>
          <span className="flex-1 text-sm"><b className="font-medium">Pesanan {activeOrder.id}</b><br /><span className="text-mauve-soft">Ketuk untuk melihat status</span></span>
        </Link>
      )}

      {upcoming && (
        <div className="mx-5 mt-4 flex items-center gap-3 rounded-2xl bg-sage-soft p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sage-dark"><Bell size={18} /></span>
          <div className="flex-1 text-sm">
            <p className="font-medium text-[#3F4A36]">{upcoming.title} · {countdownLabel(upcoming.days)}</p>
            <p className="text-[#55624A]">Siapkan bunganya dari sekarang</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => navigate(`/explore?category=${OCCASIONS.find((o) => o.id === upcoming.occasion)?.category || ''}`)}>Cari</Button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-4 gap-2 px-5">
        {shortcuts.map(({ to, label, icon: Icon, bg }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-2 text-center">
            <span className={`grid h-14 w-14 place-items-center rounded-2xl border border-line ${bg}`}><Icon size={22} strokeWidth={1.7} /></span>
            <span className="text-[11px] font-medium leading-tight">{label}</span>
          </Link>
        ))}
      </div>

      <section className="mt-8 px-5">
        <SectionTitle title="Shop by Category" />
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((c) => {
            const Icon = categoryIcons[c.icon]
            return (
              <Link key={c.id} to={`/explore?category=${c.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-blush"><Icon size={18} /></span>
                <span>
                  <span className="block text-sm font-medium">{c.name}</span>
                  <span className="block text-xs text-mauve-soft">{PRODUCTS.filter((p) => p.category === c.id).length} bouquet</span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-8">
        <div className="px-5"><SectionTitle title="Best Sellers" action="Lihat semua" onAction={() => navigate('/explore?sort=popular')} /></div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2">
          {bestSellers.map((p) => <ProductCard key={p.id} product={p} className="w-44 shrink-0" />)}
        </div>
      </section>

      {/* BYO promo */}
      <Link to="/byo" className="mx-5 mt-6 flex items-center gap-4 rounded-[28px] bg-mauve p-5 text-white">
        <div className="flex-1">
          <p className="text-xs uppercase tracking-[0.18em] text-dusty">Bloom Your Own</p>
          <p className="mt-1 font-display text-xl leading-snug">Your flowers, your story.</p>
          <p className="mt-1 text-sm text-white/80">Rangkai sendiri, lihat harganya langsung.</p>
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-dusty text-mauve-ink"><Palette size={22} /></span>
      </Link>

      <section className="mt-8 px-5 pb-8">
        <SectionTitle title="Rekomendasi untukmu" />
        <div className="grid grid-cols-2 gap-3">
          {recommended.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </Screen>
  )
}
