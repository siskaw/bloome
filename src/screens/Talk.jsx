import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MessageCircle, Send, Star, X } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { Button, Chip, EmptyState, inputCls } from '../components/ui'
import ItemArt from '../components/ItemArt'
import { Page } from './Owner'
import { useAccount, useStore } from '../store'
import { PRODUCT_BY_ID } from '../data/catalog'
import { allReviews, average, forCustom, forProduct, unread } from '../lib/reviews'
import { formatDate, formatDateTime, rupiah } from '../lib/format'

export const Stars = ({ n, size = 15 }) => <span className="inline-flex" role="img" aria-label={`${n} dari 5 bintang`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= n ? 'fill-[#E8B15A] text-[#E8B15A]' : 'text-line'} />)}</span>

// ---------- Ulasan ----------
function Review({ r, art }) {
  return (
    <li className="rounded-3xl bg-white p-4 text-sm">
      <div className="flex items-center justify-between gap-3"><b>{r.name}</b><span className="text-xs text-mauve-soft">{formatDate(r.at, { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
      <Stars n={r.stars} />
      {r.text && <p className="mt-1.5 break-words">{r.text}</p>}
      {art && r.items.filter((i) => i.custom).slice(0, 1).map((i) => <div key={i.key} className="mt-3 h-44"><ItemArt item={i.view} className="h-full w-full" /></div>)}
      {r.reply && <p className="mt-3 break-words rounded-2xl bg-blush p-3"><b>Balasan toko:</b> {r.reply}</p>}
    </li>
  )
}

export function ReviewList({ productId, custom }) {
  const state = useStore()
  const [all, setAll] = useState(false)
  const list = custom ? forCustom(allReviews(state)) : forProduct(allReviews(state), productId)
  return (
    <section className="mt-9" aria-label="Ulasan">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-xl">Ulasan pembeli</h2>{list.length > 0 && <span className="flex items-center gap-1 font-bold"><Star size={17} className="fill-[#E8B15A] text-[#E8B15A]" /> {average(list)} ({list.length})</span>}</div>
      {list.length ? <ul className="space-y-3">{(all ? list : list.slice(0, 3)).map((r) => <Review key={r.key} r={r} art={custom} />)}</ul> : <p className="rounded-3xl bg-white p-4 text-sm text-mauve-soft">Belum ada ulasan. Ulasan bisa ditulis setelah pesanan diterima.</p>}
      {list.length > 3 && !all && <Button full variant="secondary" className="mt-3" onClick={() => setAll(true)}>Lihat semua {list.length} ulasan</Button>}
    </section>
  )
}

function OwnerReview({ r }) {
  const [text, setText] = useState('')
  const [edit, setEdit] = useState(false)
  return (
    <li className="rounded-3xl bg-white p-4 text-sm">
      <div className="flex justify-between gap-2"><b>{r.name}</b><Stars n={r.stars} /></div>
      <p className="text-mauve-soft">{r.items.map((i) => i.view.name).join(', ')}</p>
      {r.text && <p className="mt-2 break-words">{r.text}</p>}
      {r.reply && !edit ? <p className="mt-3 break-words rounded-2xl bg-blush p-3"><b>Balasanmu:</b> {r.reply} <button onClick={() => { setText(r.reply); setEdit(true) }} className="ml-1 min-h-11 font-medium underline underline-offset-4">Ubah</button></p> : (
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; useStore.getState().replyReview(r.email, r.id, text.trim()); setEdit(false) }}>
          <input className={inputCls} value={text} maxLength={200} onChange={(e) => setText(e.target.value)} placeholder="Balas ulasan" aria-label={`Balas ulasan ${r.name}`} /><Button type="submit" disabled={!text.trim()}>Balas</Button>
        </form>
      )}
    </li>
  )
}

// ---------- Chat ----------
function Ref({ r }) {
  if (r.type === 'order') return <p className="mb-1.5 rounded-xl bg-black/10 px-3 py-2 text-xs font-bold">Pesanan {r.id}</p>
  const p = PRODUCT_BY_ID[r.id]
  return p ? <div className="mb-1.5 flex items-center gap-2 rounded-xl bg-black/10 p-1.5 text-xs"><ItemArt item={p} width={120} className="h-11 w-10" round="rounded-lg" /><span><b>{p.name}</b><br />{rupiah(p.price)}</span></div> : null
}

function Room({ chat, me, onSend, quick = [], attach, onDetach }) {
  const [text, setText] = useState('')
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [chat.length])
  const send = (t) => { if (t.trim()) { onSend(t.trim()); setText('') } }
  return (
    <div className="flex h-full flex-col">
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-5 py-3" role="log" aria-label="Percakapan" aria-live="polite">
        {!chat.length && <EmptyState icon={MessageCircle} title="Tanya apa saja" desc="Soal stok, susunan buket, atau pengiriman." />}
        <ul className="space-y-2">
          {chat.map((m, i) => (
            <li key={i} className={`flex ${m.from === me ? 'justify-end' : ''}`}>
              <div className={`max-w-[82%] rounded-3xl px-4 py-2.5 text-base ${m.from === me ? 'rounded-br-md bg-berry text-white' : 'rounded-bl-md bg-white'}`}>
                {m.ref && <Ref r={m.ref} />}<p className="whitespace-pre-line break-words">{m.text}</p>
                <p className={`mt-0.5 text-xs ${m.from === me ? 'text-white/80' : 'text-mauve-soft'}`}>{m.auto ? 'Balasan otomatis · ' : ''}{formatDateTime(m.at)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div ref={end} />
      </div>
      <div className="bg-white px-4 py-3">
        {attach && <div className="mb-2 flex items-center gap-2"><div className="flex-1"><Ref r={attach} /></div><button onClick={onDetach} aria-label="Lepas lampiran" className="grid h-11 w-11 place-items-center"><X size={18} /></button></div>}
        {quick.length > 0 && <div className="mb-2 flex flex-wrap gap-2">{quick.map((q) => <Chip key={q} onClick={() => send(q)}>{q}</Chip>)}</div>}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text) }}>
          <input className={inputCls} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Tulis pesan" aria-label="Tulis pesan" autoComplete="off" />
          <button type="submit" disabled={!text.trim()} aria-label="Kirim pesan" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-berry text-white transition active:scale-[.97] disabled:opacity-40"><Send size={19} /></button>
        </form>
      </div>
    </div>
  )
}

export function Chat() {
  const account = useAccount()
  const [params, setParams] = useSearchParams()
  const attach = PRODUCT_BY_ID[params.get('product')] ? { type: 'product', id: params.get('product') } : params.get('order') ? { type: 'order', id: params.get('order').slice(0, 30) } : null
  const chat = account.chat || []
  const { sendChat, readChat } = useStore.getState()
  useEffect(() => { readChat() }, [chat.length, readChat])
  const detach = () => setParams({}, { replace: true })
  const send = (t) => { sendChat(t, attach); if (attach) detach() }
  const quick = attach?.type === 'product' ? ['Masih tersedia?', 'Bisa kirim hari ini?'] : attach ? ['Kapan dikirim?', 'Bisa ubah alamat?'] : chat.length ? [] : ['Bunga apa yang cocok?', 'Bisa request warna?']
  return <div className="flex h-full flex-col bg-ivory"><Header title="Pesan ke toko" subtitle="BLOOMÉ" /><div className="min-h-0 flex-1"><Room chat={chat} me="c" onSend={send} quick={quick} attach={attach} onDetach={detach} /></div></div>
}

export function OwnerTalk() {
  const state = useStore()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'reviews' ? 'reviews' : 'chat'
  const demo = !!state.accounts[state.user.email]?.demo
  const rooms = Object.entries(state.accounts).filter(([, a]) => a.role !== 'owner' && !!a.demo === demo && a.chat?.length).sort((x, y) => y[1].chat.at(-1).at.localeCompare(x[1].chat.at(-1).at))
  const reviews = allReviews(state)
  return (
    <Page header={<Header title="Chat & ulasan" backTo="/owner" />}>
      <div className="grid grid-cols-2 gap-2 px-5 pb-3">{[['chat', 'Chat'], ['reviews', `Ulasan (${reviews.length})`]].map(([t, l]) => <Chip key={t} className="justify-center" active={tab === t} onClick={() => setParams({ tab: t }, { replace: true })}>{l}</Chip>)}</div>
      {tab === 'chat' ? (rooms.length ? (
        <ul className="space-y-2 px-5 pb-6">{rooms.map(([email, a]) => { const n = unread(a, 's'); const m = a.chat.at(-1); return <li key={email}><Link to={`/owner/chat/${encodeURIComponent(email)}`} className="flex items-center gap-3 rounded-3xl bg-white p-4 text-sm"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-marigold font-display text-lg">{a.name.charAt(0)}</span><span className="min-w-0 flex-1"><b>{a.name}</b><span className={`block truncate ${n ? 'font-bold' : 'text-mauve-soft'}`}>{m.from === 's' ? 'Kamu: ' : ''}{m.text}</span></span>{n > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-berry px-1.5 text-xs font-bold text-white">{n}</span>}</Link></li> })}</ul>
      ) : <EmptyState icon={MessageCircle} title="Belum ada chat" desc="Pertanyaan pelanggan akan muncul di sini." />)
        : reviews.length ? <ul className="space-y-3 px-5 pb-6">{reviews.map((r) => <OwnerReview key={r.key} r={r} />)}</ul> : <EmptyState icon={Star} title="Belum ada ulasan" desc="Ulasan muncul setelah pelanggan menerima pesanan." />}
    </Page>
  )
}

export function OwnerChat() {
  const { email } = useParams()
  const account = useStore((s) => (Object.hasOwn(s.accounts, email) && s.accounts[email].role !== 'owner' ? s.accounts[email] : null))
  const { replyChat, readChat } = useStore.getState()
  const n = account?.chat?.length || 0
  useEffect(() => { if (n) readChat(email) }, [n, email, readChat])
  if (!account) return <Page header={<Header title="Chat" backTo="/owner/talk" />}><EmptyState icon={MessageCircle} title="Percakapan tidak ditemukan" /></Page>
  return <div className="flex h-full flex-col bg-ivory"><Header title={account.name} subtitle={email} backTo="/owner/talk" /><div className="min-h-0 flex-1"><Room chat={account.chat || []} me="s" onSend={(t) => replyChat(email, t)} quick={['Halo, ada yang bisa dibantu?', 'Masih tersedia, Kak']} /></div></div>
}

export function ChatButton({ to = '/chat', label = 'Chat toko', className = '', text }) {
  const navigate = useNavigate()
  const account = useAccount()
  const n = account?.prefs?.chat === false ? 0 : unread(account, 'c')
  return <button onClick={() => navigate(to)} aria-label={n ? `${label}, ${n} pesan baru` : label} className={`relative h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-white transition active:scale-[.97] ${className || 'grid place-items-center'}`}><MessageCircle size={21} />{text}{n > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-berry px-1 text-xs font-bold text-white">{n}</span>}</button>
}
