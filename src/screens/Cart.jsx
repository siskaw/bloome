import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2 } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, EmptyState, Modal, QuantitySelector } from '../components/ui'
import Bouquet from '../components/Bouquet'
import { useStore } from '../store'
import { COLORS, FLOWER_BY_ID, PRODUCT_BY_ID, WRAP_BY_ID } from '../data/catalog'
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
  return { name: p.name, sub: `Ukuran ${p.size} · ${WRAP_BY_ID[p.wrap].name}`, blooms: p.blooms, wrap: p.wrap, fillers: p.fillers, link: `/product/${p.id}` }
}

export default function Cart() {
  const navigate = useNavigate()
  const cart = useStore((s) => s.cart)
  const updateQty = useStore((s) => s.updateQty)
  const remove = useStore((s) => s.removeFromCart)
  const [confirm, setConfirm] = useState(null)
  const subtotal = cart.reduce((s, i) => s + cartItemPrice(i) * i.qty, 0)
  const count = cart.reduce((n, i) => n + i.qty, 0)

  return (
    <Screen header={<Header title="Keranjang" subtitle={count ? `${count} item` : undefined} />}
      footer={cart.length > 0 && (
        <div className="flex items-center gap-4">
          <div><p className="text-xs text-mauve-soft">Subtotal</p><p className="text-lg font-bold tabular-nums">{rupiah(subtotal)}</p></div>
          <Button className="flex-1" onClick={() => navigate('/checkout')}>Checkout</Button>
        </div>
      )}>
      {cart.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Keranjangmu kosong" desc="Yuk temukan bouquet favorit atau rangkai sendiri versimu."
          action={<div className="flex flex-col gap-2"><Button onClick={() => navigate('/explore')}>Explore bouquet</Button><Button variant="secondary" onClick={() => navigate('/byo')}>Bloom Your Own</Button></div>} />
      ) : (
        <ul className="space-y-3 px-5 pb-6 pt-1">
          {cart.map((item) => {
            const v = itemView(item)
            const thumb = (
              <div className="h-24 w-20 shrink-0 rounded-2xl bg-blush p-1">
                <Bouquet blooms={v.blooms} wrapId={v.wrap} fillers={v.fillers} className="h-full w-full" />
              </div>
            )
            return (
              <li key={item.key} className="flex gap-3 rounded-3xl border border-line bg-white p-3 animate-fade-up">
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
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-bold tabular-nums">{rupiah(cartItemPrice(item) * item.qty)}</span>
                    <QuantitySelector size="sm" value={item.qty} onChange={(q) => updateQty(item.key, q)} />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <Modal open={!!confirm} title="Hapus dari keranjang?" onClose={() => setConfirm(null)}
        actions={<>
          <Button variant="secondary" className="flex-1" onClick={() => setConfirm(null)}>Batal</Button>
          <Button variant="dark" className="flex-1" onClick={() => { remove(confirm.key); setConfirm(null) }}>Hapus</Button>
        </>}>
        {confirm && <>{itemView(confirm).name} akan dihapus dari keranjang.</>}
      </Modal>
    </Screen>
  )
}
