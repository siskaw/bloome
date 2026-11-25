import { NavLink, useNavigate } from 'react-router-dom'
import { ChevronLeft, Compass, Heart, Home, ShoppingBag, User } from 'lucide-react'
import { useCartCount } from '../store'

export function Screen({ header, footer, children, nav, className = '' }) {
  return (
    <div className="flex h-full flex-col bg-ivory">
      {header}
      <main className={`scroll-area flex-1 overflow-y-auto ${className}`}>{children}</main>
      {footer && <div className="border-t border-line bg-white/95 px-5 py-3 backdrop-blur">{footer}</div>}
      {nav && <BottomNav />}
    </div>
  )
}

export function Header({ title, back = true, backTo, right, subtitle }) {
  const navigate = useNavigate()
  const goBack = () => {
    if (backTo) navigate(backTo)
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

export function CartButton() {
  const count = useCartCount()
  const navigate = useNavigate()
  return (
    <button onClick={() => navigate('/cart')} className="relative grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm hover:bg-blush" aria-label={`Keranjang, ${count} item`}>
      <ShoppingBag size={20} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-mauve px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  )
}

const tabs = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
]

export function BottomNav() {
  return (
    <nav className="grid shrink-0 grid-cols-4 border-t border-line bg-white pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5">
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors ${isActive ? 'text-mauve' : 'text-mauve-soft/70 hover:text-mauve'}`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`grid h-8 w-14 place-items-center rounded-full ${isActive ? 'bg-blush' : ''}`}>
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              </span>
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
