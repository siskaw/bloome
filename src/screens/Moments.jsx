import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellRing, CalendarHeart, Plus, Trash2 } from 'lucide-react'
import { Header, Screen } from '../components/layout'
import { BottomSheet, Button, Chip, EmptyState, Field, SimBadge, inputCls } from '../components/ui'
import { useStore } from '../store'
import { OCCASIONS } from '../data/catalog'
import { countdownLabel, daysUntil, formatDate, nextOccurrence, todayISO } from '../lib/format'

const REMINDERS = [1, 3, 7]
const blank = { title: '', occasion: 'birthday', date: '', remindDays: 3, yearly: true }

export default function Moments() {
  const navigate = useNavigate()
  const moments = useStore((s) => s.moments)
  const addMoment = useStore((s) => s.addMoment)
  const removeMoment = useStore((s) => s.removeMoment)
  const showToast = useStore((s) => s.showToast)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})

  const list = moments
    .map((m) => { const next = nextOccurrence(m.date, m.yearly); return { ...m, next, days: daysUntil(next) } })
    .sort((a, b) => (a.days < 0) - (b.days < 0) || a.days - b.days)

  const save = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Beri nama momen, mis. "Ulang tahun Mama"'
    if (!form.date) e.date = 'Pilih tanggal'
    else if (!form.yearly && form.date < todayISO()) e.date = 'Tanggal sudah lewat. Aktifkan "ulang tiap tahun" atau pilih tanggal lain.'
    setErrors(e)
    if (Object.keys(e).length) return
    addMoment({ ...form, title: form.title.trim() })
    setOpen(false)
    setForm(blank)
    showToast('Momen tersimpan · pengingat aktif (simulasi)')
  }

  return (
    <Screen header={<Header title="Bloom Moments" right={<button onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full bg-mauve text-white" aria-label="Tambah momen"><Plus size={20} /></button>} />}>
      <div className="px-5 pb-8">
        <p className="text-sm text-mauve-soft">Simpan tanggal penting dan dapatkan pengingat untuk menyiapkan bunga. <SimBadge>Notifikasi simulasi</SimBadge></p>
        {list.length ? (
          <ul className="mt-4 space-y-3">
            {list.map((m) => {
              const occ = OCCASIONS.find((o) => o.id === m.occasion)
              const soon = m.days >= 0 && m.days <= m.remindDays
              return (
                <li key={m.id} className={`rounded-3xl border p-4 ${soon ? 'border-dusty bg-blush' : 'border-line bg-white'}`}>
                  <div className="flex items-start gap-3">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-center leading-none shadow-sm">
                      <span><b className="block font-display text-xl">{m.next.getDate()}</b><span className="text-[11px] uppercase text-mauve-soft">{formatDate(m.next, { month: 'short' })}</span></span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{m.title}</p>
                      <p className="text-sm text-mauve-soft">{occ?.name} · {m.yearly ? 'setiap tahun' : 'sekali'}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-sage-dark"><BellRing size={12} /> Pengingat H-{m.remindDays}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${soon ? 'bg-mauve text-white' : 'bg-ivory'}`}>{countdownLabel(m.days)}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant={soon ? 'dark' : 'secondary'} className="flex-1" onClick={() => navigate(`/explore?category=${occ?.category || ''}`)}>Cari bunga</Button>
                    <button onClick={() => removeMoment(m.id)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white" aria-label={`Hapus ${m.title}`}><Trash2 size={16} /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState icon={CalendarHeart} title="Belum ada momen" desc="Tambahkan ulang tahun, anniversary, atau wisuda orang tersayang supaya tidak terlewat."
            action={<Button onClick={() => setOpen(true)}>Tambah momen</Button>} />
        )}
      </div>

      <BottomSheet open={open} title="Momen baru" onClose={() => setOpen(false)} footer={<Button full onClick={save}>Simpan pengingat</Button>}>
        <div className="space-y-4 pt-2">
          <Field label="Nama momen" error={errors.title}>
            <input className={inputCls} value={form.title} maxLength={40} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ulang tahun Mama" />
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium">Jenis momen</p>
            <div className="flex flex-wrap gap-2">{OCCASIONS.map((o) => <Chip key={o.id} active={form.occasion === o.id} onClick={() => setForm({ ...form, occasion: o.id })}>{o.name}</Chip>)}</div>
          </div>
          <Field label="Tanggal" error={errors.date}>
            <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#5B454B]" checked={form.yearly} onChange={(e) => setForm({ ...form, yearly: e.target.checked })} /> Ulang setiap tahun</label>
          <div>
            <p className="mb-2 text-sm font-medium">Ingatkan aku</p>
            <div className="flex gap-2">{REMINDERS.map((d) => <Chip key={d} active={form.remindDays === d} onClick={() => setForm({ ...form, remindDays: d })}>H-{d}</Chip>)}</div>
          </div>
        </div>
      </BottomSheet>
    </Screen>
  )
}
