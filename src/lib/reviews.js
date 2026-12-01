// Ulasan hanya berasal dari pesanan yang sudah selesai.
export function allReviews({ accounts, user, orders }) {
  const me = accounts[user?.email]
  return Object.entries(accounts)
    .filter(([, a]) => a.role !== 'owner' && (!me || !!a.demo === !!me.demo)) // akun contoh dan asli tidak bercampur
    .flatMap(([email, a]) => (email === user?.email ? orders : a.data?.orders || [])
      .filter((o) => o.rating && o.stage >= 3)
      .map((o) => ({ key: `${email}-${o.id}`, email, name: a.prefs?.hideName ? `${a.name.charAt(0)}***${a.name.trim().slice(-1)}` : a.name.split(' ')[0], id: o.id, stars: o.rating, text: o.review || '', at: o.reviewAt || o.createdAt, reply: o.reviewReply, items: o.items })))
    .sort((x, y) => y.at.localeCompare(x.at))
}
export const forProduct = (list, id) => list.filter((r) => r.items.some((i) => i.productId === id))
export const forCustom = (list) => list.filter((r) => r.items.some((i) => i.custom))
export const average = (list) => (list.reduce((s, r) => s + r.stars, 0) / list.length).toFixed(1)

export const unread = (a, side) => (a?.chat || []).filter((m) => m.from !== side && m.at > (a[side === 'c' ? 'readC' : 'readS'] || '')).length
