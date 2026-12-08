import { useNavigate } from 'react-router-dom'
import { CalendarHeart, ChevronLeft, ChevronRight, CircleHelp, Clock, Heart, MapPin, Package, Pencil, Settings, ShieldCheck, Star, Store, TicketPercent, Truck, Wallet } from 'lucide-react'
import { Badge, CartButton, Screen } from '../components/layout'
import { Button } from '../components/ui'
import DemoButtons from '../components/DemoButtons'
import { orderStatus } from '../lib/orders'
import { useAccount, useStore } from '../store'

export function Avatar({ account, className = 'h-14 w-14 text-xl' }) {
  return account?.profile?.photo
    ? <img src={account.profile.photo} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
    : <span className={`grid shrink-0 place-items-center rounded-full bg-marigold font-display text-mauve-ink ${className}`}>{(account?.name || 'T').charAt(0).toUpperCase()}</span>
}

const Card = ({ title, action, onAction, children }) => (
  <section className="rounded-2xl bg-white px-4 pb-5 pt-4">
    <div className="mb-4 flex min-h-6 items-center justify-between"><h2 className="font-display text-lg">{title}</h2>{action && <button onClick={onAction} className="relative flex items-center gap-0.5 text-xs text-mauve-soft before:absolute before:-inset-3">{action}<ChevronRight size={14} /></button>}</div>
    {children}
  </section>
)

const Tile = ({ icon: I, label, n, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-2 text-center text-xs leading-tight">
    <span className="relative"><I size={24} strokeWidth={1.7} className="text-mauve" />{n > 0 && <Badge n={n} />}</span>{label}
  </button>
)

export default function Profile() {
  const navigate = useNavigate()
  const account = useAccount()
  const { user, orders, wishlist } = useStore()
  const count = (t) => orders.filter((o) => orderStatus(o) === t).length
  const toReview = orders.filter((o) => orderStatus(o) === 'done' && !o.rating).length
  const go = (to) => () => navigate(to)

  return (
    <Screen nav>
      <div className="rounded-b-[28px] bg-berry px-5 pb-5 pt-3 text-white">
        <div className="flex items-center gap-2 text-mauve-ink">
          <button onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/home'))} aria-label="Kembali" className="-ml-2 mr-auto grid h-10 w-10 place-items-center text-white"><ChevronLeft size={24} /></button>
          <button onClick={go('/me/settings')} aria-label="Pengaturan" className="grid h-10 w-10 place-items-center rounded-full bg-white"><Settings size={19} /></button>
          <CartButton />
        </div>
        {account ? (
          <button onClick={go('/me/edit')} className="mt-2 flex w-full items-center gap-3.5 text-left">
            <Avatar account={account} className="h-14 w-14 text-2xl" />
            <span className="min-w-0 flex-1"><span className="block truncate font-display text-lg">{account.name}</span><span className="block truncate text-xs">{account.profile?.bio || user.email}</span></span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20"><Pencil size={16} /><span className="sr-only">Ubah profil</span></span>
          </button>
        ) : (
          <div className="mt-3 flex items-center gap-4">
            <Avatar className="h-16 w-16 text-2xl" />
            <p className="flex-1 text-sm">Masuk untuk melihat pesanan dan profilmu.</p>
          </div>
        )}
        {!account && <div className="mt-4 grid grid-cols-2 gap-2"><Button variant="secondary" onClick={() => navigate('/login', { state: { from: '/profile' } })}>Masuk</Button><Button variant="dark" onClick={() => navigate('/login?mode=register', { state: { from: '/profile' } })}>Daftar</Button></div>}
      </div>

      <div className="space-y-3 px-5 py-4">
        {account?.demo && <DemoButtons only="owner" />}
        <Card title="Pesanan Saya" action="Riwayat" onAction={go('/orders?tab=done')}>
          <div className="grid grid-cols-4 items-start">
            <Tile icon={Wallet} label="Belum Bayar" n={count('unpaid')} onClick={go('/orders?tab=unpaid')} />
            <Tile icon={Package} label="Dikemas" n={count('packed')} onClick={go('/orders?tab=packed')} />
            <Tile icon={Truck} label="Dikirim" n={count('shipped')} onClick={go('/orders?tab=shipped')} />
            <Tile icon={Star} label="Beri Ulasan" n={toReview} onClick={go('/orders?tab=done')} />
          </div>
        </Card>
        <Card title="Aktivitas">
          <div className="grid grid-cols-4 items-start">
            <Tile icon={Heart} label="Wishlist" n={wishlist.length} onClick={go('/wishlist')} />
            <Tile icon={Clock} label="Dilihat" onClick={go('/me/viewed')} />
            <Tile icon={Star} label="Ulasanku" onClick={go('/me/reviews')} />
            <Tile icon={CalendarHeart} label="Momen" onClick={go('/moments')} />
          </div>
        </Card>
        <Card title="Layanan">
          <div className="grid grid-cols-4 items-start">
            <Tile icon={TicketPercent} label="Voucher" onClick={go('/me/vouchers')} />
            <Tile icon={MapPin} label="Alamat" onClick={go('/checkout/address?mode=manage')} />
            <Tile icon={ShieldCheck} label="Keamanan" onClick={go('/me/security')} />
            <Tile icon={CircleHelp} label="Bantuan" onClick={go('/me/help')} />
          </div>
        </Card>
        {!account && <button onClick={go('/login?role=owner')} className="flex min-h-12 w-full items-center justify-center gap-2 text-sm text-mauve-soft"><Store size={16} /> Masuk sebagai pemilik toko</button>}
        <p className="flex items-center justify-center gap-1 pt-2 text-xs text-mauve-soft">BLOOMÉ · by siskawnr <Heart size={12} className="fill-berry text-berry" aria-label="love" /></p>
      </div>
    </Screen>
  )
}
