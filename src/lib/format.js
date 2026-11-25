export const rupiah = (n) => 'Rp' + Math.round(n || 0).toLocaleString('id-ID')

export const formatDate = (d, opts = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(d).toLocaleDateString('id-ID', opts)

export const formatDateTime = (d) =>
  new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const todayISO = () => toISODate(new Date())

export const toISODate = (date) => {
  const d = new Date(date)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export const addDays = (date, n) => {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

// Tanggal kemunculan berikutnya untuk momen (tahunan atau sekali).
export function nextOccurrence(dateISO, yearly) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [y, m, d] = dateISO.split('-').map(Number)
  if (!yearly) return new Date(y, m - 1, d)
  let next = new Date(today.getFullYear(), m - 1, d)
  if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d)
  return next
}

export function daysUntil(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const t = new Date(date)
  t.setHours(0, 0, 0, 0)
  return Math.round((t - today) / 86400000)
}

export const countdownLabel = (days) =>
  days < 0 ? 'Sudah lewat' : days === 0 ? 'Hari ini' : days === 1 ? 'Besok' : `${days} hari lagi`
