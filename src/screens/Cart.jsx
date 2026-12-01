import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ClipboardList, ShoppingBag, Trash2 } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, EmptyState, Modal, QuantitySelector } from '../components/ui'
import ItemArt from '../components/ItemArt'
import { DEPT_BY_ID } from '../data/shop'
import { isSelected, useStore } from '../store'
import { COLORS, FLOWER_BY_ID, PRODUCT_BY_ID, stockOf, WRAP_BY_ID } from '../data/catalog'
import { cartItemPrice } from '../lib/pricing'
import { rupiah } from '../lib/format'

export function itemView(item) {
  if (item.kind === 'custom') {
    const c = item.custom
    return {
      name: c.name,
      sub: c.flowers.map((f) => `${f.qty} ${FLOWER_BY_ID[f.typeId].name} ${COLORS[f.colorId].name.toLowerCase()}`).join(', ') + ` · ${WRAP_BY_ID[c.wrappingId].name}`,
      blooms: c.blooms, wrap: c.wrappingId, fillers: c.fillers, card: c.card,
    }
  }
  const p = PRODUCT_BY_ID[item.productId]
  if (!p.blooms) return { id: p.id, name: p.name, sub: `${DEPT_BY_ID[p.dept].title} · ${p.info[0].join(' ')}`, link: `/product/${p.id}` }
  return { id: p.id, name: p.name, sub: `Ukuran ${p.size} · ${WRAP_BY_ID[p.wrap].name}`, blooms: p.blooms, wrap: p.wrap, fillers: p.fillers, link: `/product/${p.id}` }
}

export default function Cart() {
  const navigate = useNavigate()
  const fromByo = useLocation().state?.home
  const cart = useStore((s) => s.cart)
  const updateQty = useStore((s) => s.updateQty)
  const remove = useStore((s) => s.removeFromCart)
  const [confirm, setConfirm] = useState(null)
  const { selectItem, selectAll, removeSelected } = useStore.getState()
  const picked = cart.filter(isSelected)
  const all = picked.length === cart.length
  const pickedCount = picked.reduce((n, i) => n + i.qty, 0)
  const subtotal = picked.reduce((s, i) => s + cartItemPrice(i) * i.qty, 0)
  const count = cart.reduce((n, i) => n + i.qty, 0)

  return (
    <Screen header={<Header title="Keranjang" backTo={fromByo ? '/home' : undefined} subtitle={count ? `${count} item` : undefined} right={<Link to="/orders" className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-blush"><ClipboardList size={18} /> Pesanan</Link>} />}
      footer={cart.length > 0 && (
        <div className="flex items-center gap-4">
          <div><p className="text-xs text-mauve-soft">Subtotal</p><p className="text-sm font-bold tabular-nums">{rupiah(subtotal)}</p></div>
          <Button className="flex-1" disabled={!picked.length} onClick={() => { useStore.getState().setCheckout({ buyNow: null }); navigate('/checkout') }}>{picked.length ? `Checkout (${pickedCount})` : 'Pilih item dulu'}</Button>
        </div>
      )}>
      {cart.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Keranjangmu kosong" desc="Yuk temukan bunga, hadiah, atau rangkai sendiri versimu."
          action={<div className="flex flex-col gap-2"><Button onClick={() => navigate('/explore')}>Explore bouquet</Button><Button variant="secondary" onClick={() => navigate('/byo')}>Bloom Your Own</Button></div>} />
      ) : (
        <>
        <div className="sticky top-0 z-10 flex items-center justify-between bg-ivory px-5 pb-2">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={all} ref={(el) => { if (el) el.indeterminate = !all && picked.length > 0 }} onChange={() => selectAll(!all)} className="h-5 w-5 accent-[#5B454B]" />
            Pilih semua
          </label>
          {picked.length > 0 && <button onClick={() => setConfirm('selected')} className="min-h-11 px-2 text-sm font-medium underline underline-offset-4">Hapus ({pickedCount})</button>}
        </div>
        <ul className="space-y-3 px-5 pb-6">
          {cart.map((item) => {
            const v = itemView(item)
            const thumb = (
              <div className="h-24 w-20 shrink-0">
                <ItemArt item={v} className="h-full w-full" />
              </div>
            )
            return (
              <li key={item.key} className={`flex gap-2 rounded-3xl border bg-white p-3 animate-fade-up ${isSelected(item) ? 'border-dusty' : 'border-line'}`}>
                <label className="-ml-1 grid w-8 shrink-0 cursor-pointer place-items-center">
                  <input type="checkbox" checked={isSelected(item)} onChange={(e) => selectItem(item.key, e.target.checked)} aria-label={`Pilih ${v.name}`} className="h-5 w-5 accent-[#5B454B]" />
                </label>
                {v.link ? <Link to={v.link}>{thumb}</Link> : thumb}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-medium">{v.name}</h3>
                      <p className="line-clamp-2 text-xs text-mauve-soft">{v.sub}</p>
                      {v.card && <p className="mt-0.5 text-xs text-sage-dark">+ kartu untuk {v.card.to || 'penerima'}</p>}
                    </div>
                    <button onClick={() => setConfirm(item)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-blush" aria-label={`Hapus ${v.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold tabular-nums">{rupiah(cartItemPrice(item) * item.qty)}</span>
                    <QuantitySelector size="sm" min={0} max={item.productId ? Math.max(1, Math.min(10, stockOf(PRODUCT_BY_ID[item.productId]))) : 10} value={item.qty} onChange={(q) => (q ? updateQty(item.key, q) : setConfirm(item))} />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        </>
      )}
      <Modal open={!!confirm} title="Hapus dari keranjang?" onClose={() => setConfirm(null)}
        actions={<>
          <Button variant="secondary" className="flex-1" onClick={() => setConfirm(null)}>Batal</Button>
          <Button variant="dark" className="flex-1" onClick={() => { confirm === 'selected' ? removeSelected() : remove(confirm.key); setConfirm(null) }}>Hapus</Button>
        </>}>
        {confirm && <>{confirm === 'selected' ? `${pickedCount} item terpilih` : itemView(confirm).name} akan dihapus dari keranjang.</>}
      </Modal>
    </Screen>
  )
}
