import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, Field, inputCls } from '../components/ui'
import GreetingCard from '../components/GreetingCard'
import { CloseByo, StepBar } from './BloomYourOwn'
import { isSelected, useStore } from '../store'
import { kindsOf, meaningText } from '../lib/gift'
import { CARD_DESIGNS, NOTE_TEMPLATES, PRODUCT_BY_ID } from '../data/catalog'
import { rupiah } from '../lib/format'

const MAX = 200

// Bloom Notes dipakai di dua konteks: langkah 3 Bloom Your Own, dan kartu untuk pesanan saat checkout.
export default function BloomNotes() {
  const [params] = useSearchParams()
  const forOrder = params.get('mode') === 'order'
  const navigate = useNavigate()
  const draft = useStore((s) => s.draft)
  const setDraft = useStore((s) => s.setDraft)
  const orderCard = useStore((s) => s.orderCard)
  const setOrderCard = useStore((s) => s.setOrderCard)
  // Nama penerima dan pengirim diisi otomatis dari data yang sudah ada.
  const { checkout, addresses, user, cart } = useStore()
  const recipient = (addresses.find((a) => a.id === checkout.addrId) || addresses.find((a) => a.primary) || addresses[0])?.recipient
  const initial = (forOrder ? orderCard : draft.card) || { designId: 'ivory', to: (forOrder && recipient) || '', message: '', from: user?.email ? user.name : '' }
  const flowers = forOrder ? (checkout.buyNow ? [checkout.buyNow] : cart.filter(isSelected)).flatMap((i) => i.custom?.flowers.map((f) => ({ type: f.typeId })) || PRODUCT_BY_ID[i.productId]?.blooms || []) : draft.flowers.map((f) => ({ type: f.typeId }))
  const meaning = flowers.length ? meaningText(kindsOf(flowers)) : ''
  const [card, setCard] = useState(initial)
  const [error, setError] = useState('')

  if (!forOrder && !draft.flowers.length) return <Navigate to="/byo/flowers" replace />

  const save = (value) => {
    if (forOrder) {
      setOrderCard(value)
      navigate(-1)
    } else {
      setDraft({ card: value })
      navigate('/byo/preview')
    }
  }
  const submit = () => {
    if (!card.message.trim()) return setError('Tulis pesan dulu, atau pilih "Tanpa kartu".')
    save({ ...card, to: card.to.trim(), message: card.message.trim(), from: card.from.trim() })
  }
  const set = (k) => (e) => { setError(''); setCard({ ...card, [k]: e.target.value.slice(0, k === 'message' ? MAX : 40) }) }

  return (
    <Screen
      header={<Header title="Bloom Notes" subtitle={forOrder ? 'Kartu ucapan untuk pesanan' : 'Langkah 4 dari 5 · opsional'} backTo={forOrder ? undefined : '/byo/arrange'} right={!forOrder && <CloseByo />} />}
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => save(null)}>Tanpa kartu</Button>
          <Button className="flex-[1.4]" onClick={submit}>Simpan kartu</Button>
        </div>
      }>
      {!forOrder && <StepBar current={3} />}
      <div className="px-5 pb-6">
        <GreetingCard card={card} className="animate-fade-up" />

        <h2 className="mb-2 mt-6 font-display text-xl">Desain kartu</h2>
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Desain kartu">
          {CARD_DESIGNS.map((d) => (
            <button key={d.id} role="radio" aria-checked={card.designId === d.id} onClick={() => setCard({ ...card, designId: d.id })} className="text-center">
              <span className={`relative grid aspect-[3/4] place-items-center rounded-xl border-2 ${card.designId === d.id ? 'border-mauve' : 'border-line'}`} style={{ background: d.bg }}>
                <span className="h-4 w-4 rounded-full" style={{ background: d.accent }} />
                {card.designId === d.id && <Check size={14} className="absolute right-1 top-1" style={{ color: d.ink }} />}
              </span>
              <span className="mt-1 block text-xs leading-tight">{d.name}</span>
              <span className="block text-xs text-mauve-soft">{rupiah(d.price)}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <Field label="Untuk">
            <input className={inputCls} value={card.to} onChange={set('to')} placeholder="Nama penerima" />
          </Field>
          <Field label="Pesan" error={error} hint={`${card.message.length}/${MAX} karakter`}>
            <textarea className={`${inputCls} min-h-28 resize-none`} value={card.message} onChange={set('message')} placeholder="Tulis ucapanmu…" />
          </Field>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            {meaning && <button onClick={() => { setError(''); setCard({ ...card, message: meaning }) }} className="shrink-0 rounded-full bg-marigold px-4 py-2 text-xs font-medium">Pakai arti bunga</button>}
            {NOTE_TEMPLATES.map((t) => (
              <button key={t} onClick={() => { setError(''); setCard({ ...card, message: t }) }} className="max-w-56 shrink-0 truncate rounded-full bg-blush px-3 py-2 text-xs">
                {t}
              </button>
            ))}
          </div>
          <Field label="Dari">
            <input className={inputCls} value={card.from} onChange={set('from')} placeholder="Namamu (boleh dikosongkan)" />
          </Field>
        </div>
      </div>
    </Screen>
  )
}
