import { NavLink, useNavigate } from 'react-router-dom'
import { ChevronLeft, ClipboardList, Compass, Heart, Home, MessageCircle, ShoppingBag, User } from 'lucide-react'
import { unread } from '../lib/reviews'
import { useAccount, useCartCount, useStore } from '../store'
import { isActive as orderActive } from '../lib/orders'

export function Screen({ header, footer, children, nav, className = '' }) {
  return (
    <div className="flex h-full flex-col bg-ivory">
      {header}
      <main className={`scroll-area flex-1 overflow-y-auto overflow-x-hidden ${className}`}>{children}</main>
      {footer && <div className="border-t border-line bg-white/95 px-5 py-3 backdrop-blur">{footer}</div>}
      {nav && <BottomNav />}
    </div>
  )
}

export function Header({ title, back = true, backTo, right, subtitle }) {
  const navigate = useNavigate()
  const goBack = () => {
    if (backTo) navigate(backTo, { replace: true })
    else if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/home')
  }
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 bg-ivory px-3">
      {back ? (
        <button onClick={goBack} className="grid h-11 w-11 place-items-center rounded-full hover:bg-blush" aria-label="Kembali">
          <ChevronLeft size={24} />
        </button>
      ) : (
        <span className="w-2" />
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-bold">{title}</h1>
        {subtitle && <p className="truncate text-xs text-mauve-soft">{subtitle}</p>}
      </div>
      {right}
    </header>
  )
}

// Ikon pesan dan keranjang selalu berdampingan di kepala halaman.
export function CartButton() {
  const chats = unread(useAccount(), 'c')
  const navigate = useNavigate()
  return (
    <div className="flex shrink-0 gap-2">
      <button onClick={() => navigate('/chat')} aria-label={chats ? `Pesan ke toko, ${chats} baru` : 'Pesan ke toko'} className="relative grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm transition active:scale-[.97]">
        <MessageCircle size={20} />
        {chats > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-berry px-1 text-[11px] font-bold text-white">{chats}</span>}
      </button>
      <CartIcon />
    </div>
  )
}

function CartIcon() {
  const count = useCartCount()
  const navigate = useNavigate()
  return (
    <button data-cart onClick={() => navigate('/cart')} className="relative grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm hover:bg-blush" aria-label={`Keranjang, ${count} item`}>
      <ShoppingBag size={20} />
      {count > 0 && (
        <span key={count} className="bump absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-berry px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  )
}

const tabs = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
]

export function BottomNav() {
  const active = useStore((s) => s.orders.filter(orderActive).length)
  const chats = unread(useAccount(), 'c')
  return (
    <nav className="grid shrink-0 grid-cols-5 rounded-t-[28px] bg-white pb-[max(env(safe-area-inset-bottom),6px)] pt-2 shadow-[0_-6px_24px_rgba(91,69,75,0.08)]">
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors ${isActive ? 'text-berry font-bold' : 'text-mauve-soft hover:text-mauve'}`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`relative grid h-8 w-14 place-items-center rounded-full transition ${isActive ? 'bump bg-berry text-white' : ''}`}>
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                {to === '/profile' && chats > 0 && <span className="absolute right-1 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-marigold px-1 text-[10px] font-bold text-mauve-ink">{chats}</span>}
                {to === '/orders' && active > 0 && <span className="absolute right-1 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-marigold px-1 text-[10px] font-bold text-mauve-ink">{active}</span>}
              </span>
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
