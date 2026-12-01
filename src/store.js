import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { applyShop, COLORS, DEFAULT_VOUCHERS, FLOWER_BY_ID, ORDER_STAGES, PRODUCT_BY_ID, stemsLeft, stockOf } from './data/catalog'
import { proofState } from './lib/proof'
import { PAY_LIMIT } from './lib/orders'
import { flowersFrom, MAX_STEMS, reconcile, tidy } from './lib/arrange'
import { DEMO, demoAccounts } from './lib/demo'

export const emptyDraft = () => ({ flowers: [], layout: [], wrappingId: null, fillers: [], card: null })

const uid = () => Math.random().toString(36).slice(2, 9)

const blankData = () => ({
  wishlist: [],
  cart: [],
  orders: [],
  moments: [],
  addresses: [],
  viewed: [], // produk yang terakhir dibuka
  draft: emptyDraft(),
  orderCard: null,
  checkout: {}, // isian checkout, supaya tidak hilang saat pindah layar
})
const pickData = (s) => Object.fromEntries(Object.keys(blankData()).map((k) => [k, s[k]]))

const initialData = () => ({ onboarded: false, user: null, accounts: {}, guestData: null, shop: { catalog: {}, added: [], stems: {}, vouchers: DEFAULT_VOUCHERS }, ...blankData() })

export const useStore = create(
  persist(
    (set, get) => ({
      ...initialData(),
      toast: null,

      showToast: (msg) => {
        const id = Date.now()
        set({ toast: { id, msg } })
        setTimeout(() => get().toast?.id === id && set({ toast: null }), 2200)
      },

      completeOnboarding: () => set({ onboarded: true }),
      // Data belanja sebelum masuk ikut dibawa ke akun.
      registerAccount: (email, a) => {
        const accounts = { ...get().accounts, [email]: a }
        if (a.role === 'owner') set({ accounts, guestData: pickData(get()), ...blankData(), user: { name: a.name, email } })
        else set({ accounts, user: { name: a.name, email } })
      },
      signIn: (email) => {
        const a = get().accounts[email]
        const guest = pickData(get())
        if (a.role === 'owner') return set({ guestData: guest, ...blankData(), user: { name: a.name, email } })
        const own = { ...blankData(), ...a.data }
        const cart = [...own.cart]
        for (const i of guest.cart) {
          const at = cart.findIndex((x) => x.kind === 'product' && x.productId === i.productId)
          if (i.kind === 'product' && at >= 0) cart[at] = { ...cart[at], qty: Math.min(10, cart[at].qty + i.qty), selected: i.selected }
          else cart.push(i)
        }
        set({
          ...own, cart,
          wishlist: [...new Set([...own.wishlist, ...guest.wishlist])],
          orders: [...guest.orders, ...own.orders], moments: [...own.moments, ...guest.moments], addresses: [...own.addresses, ...guest.addresses],
          viewed: [...new Set([...(guest.viewed || []), ...(own.viewed || [])])].slice(0, 30),
          draft: guest.draft.flowers.length ? guest.draft : own.draft,
          orderCard: guest.orderCard || own.orderCard,
          checkout: { ...own.checkout, ...guest.checkout },
          user: { name: a.name, email },
        })
      },
      setPassword: (email, p) => set({ accounts: { ...get().accounts, [email]: { ...get().accounts[email], ...p } } }),
      // Simpan data ke akun, lalu kosongkan layar untuk pengguna berikutnya.
      // Akun contoh: datanya terpisah dari akun asli dan dari data tamu.
      enterDemo: (role) => {
        if (get().user) get().logout()
        if (!get().accounts[DEMO.owner]) {
          const demo = demoAccounts()
          set({ accounts: { ...get().accounts, ...demo } })
          const held = Object.values(demo).flatMap((a) => a.data?.orders || []).filter((o) => o.stage < 3).flatMap((o) => o.items)
          get().moveStock(held, -1)
        }
        const a = get().accounts[DEMO[role]]
        set({ guestData: pickData(get()), ...blankData(), ...a.data, user: { name: a.name, email: DEMO[role] }, onboarded: true })
      },
      logout: () => {
        const { user, accounts } = get()
        const a = accounts[user?.email]
        if (a?.role === 'owner') return set({ ...blankData(), ...get().guestData, guestData: null, user: null })
        set({ ...blankData(), ...(a?.demo ? get().guestData : {}), guestData: null, user: null, accounts: a ? { ...accounts, [user.email]: { ...a, data: pickData(get()) } } : accounts })
      },

      toggleWishlist: (id) => {
        const has = get().wishlist.includes(id)
        set({ wishlist: has ? get().wishlist.filter((x) => x !== id) : [...get().wishlist, id] })
        get().showToast(has ? 'Dihapus dari wishlist' : 'Disimpan ke wishlist')
      },

      addProductToCart: (productId, qty = 1) => {
        const cart = get().cart
        const p = PRODUCT_BY_ID[productId]
        const inCart = cart.find((i) => i.productId === productId)?.qty || 0
        if (!p || p.hidden || inCart + qty > stockOf(p)) return get().showToast(p && !p.hidden && stockOf(p) ? `Stok tinggal ${stockOf(p)}` : 'Stok habis')
        const found = cart.find((i) => i.kind === 'product' && i.productId === productId)
        set({
          cart: found
            ? cart.map((i) => (i === found ? { ...i, qty: Math.min(10, i.qty + qty), selected: true } : i))
            : [...cart, { key: uid(), kind: 'product', productId, qty }],
        })
        get().showToast('Ditambahkan ke keranjang')
      },
      addCustomToCart: (custom) => {
        set({ cart: [...get().cart, { key: uid(), kind: 'custom', custom, qty: 1 }], draft: emptyDraft() })
        get().showToast('Custom bouquet masuk keranjang')
      },
      selectItem: (key, selected) => set({ cart: get().cart.map((i) => (i.key === key ? { ...i, selected } : i)) }),
      selectAll: (selected) => set({ cart: get().cart.map((i) => ({ ...i, selected })) }),
      removeSelected: () => set({ cart: get().cart.filter((i) => !isSelected(i)) }),
      updateQty: (key, qty) => set({ cart: get().cart.map((i) => (i.key === key ? { ...i, qty } : i)) }),

      saveShop: (patch) => {
        const shop = { ...get().shop, ...patch }
        set({ shop })
        applyShop(shop)
      },
      moveStock: (items, sign) => {
        const catalog = { ...get().shop.catalog }
        const stems = { ...get().shop.stems }
        for (const i of items) {
          for (const f of i.custom?.flowers || []) {
            const k = `${f.typeId}-${f.colorId}`
            stems[k] = Math.max(0, (stems[k] ?? stemsLeft(f.typeId, f.colorId)) + sign * f.qty * i.qty)
          }
          const p = PRODUCT_BY_ID[i.productId]
          if (p) catalog[p.id] = { ...catalog[p.id], stock: Math.max(0, (catalog[p.id]?.stock ?? stockOf(p)) + sign * i.qty) }
        }
        get().saveShop({ catalog, stems })
      },
      setStems: (key, n) => get().saveShop({ stems: { ...get().shop.stems, [key]: Math.min(999, Math.max(0, n)) } }),
      saveProduct: (id, { photo, dept, sub, ...edit }) => {
        const { catalog, added } = get().shop
        if (id) {
          const before = get().shop
          try {
            // photo undefined = kembali ke foto awal
            get().saveShop({ catalog: { ...catalog, [id]: { ...catalog[id], ...edit, photo } } })
          } catch (e) {
            get().saveShop(before)
            throw e
          }
          return
        }
        const p = { id: `p-${uid()}`, photo, dept, sub, category: sub, name: edit.name, price: edit.price, description: edit.description, colors: [], rating: 0, reviews: 0, includes: [edit.name], info: [['Kondisi', 'Baru'], ['Dari', 'BLOOMÉ'], ['Kirim', 'H+0 / H+1']], recipients: ['partner', 'mom', 'friend', 'work', 'teacher'] }
        get().saveShop({ added: [p, ...added], catalog: { ...catalog, [p.id]: edit } })
      },
      saveVoucher: (code, v) => {
        const list = get().shop.vouchers
        get().saveShop({ vouchers: !v ? list.filter((x) => x.code !== code) : list.some((x) => x.code === code) ? list.map((x) => (x.code === code ? v : x)) : [v, ...list] })
      },
      // Aksi pemilik terhadap pesanan milik satu pelanggan.
      ownerUpdate: (email, id, action, value) => {
        const { accounts, user } = get()
        if (accounts[user?.email]?.role !== 'owner') return
        const a = accounts[email]
        const o = a.data.orders.find((x) => x.id === id)
        const stamp = (stage) => ({ stage, stageTimes: [...o.stageTimes, new Date().toISOString()] })
        if (action === 'ship' && proofState(o) !== 'ok') return get().showToast('Foto buket belum disetujui pelanggan')
        const patch = {
          pack: () => stamp(1),
          proof: () => ({ proof: { photo: value, at: new Date().toISOString(), status: 'wait', revised: !!o.proof } }),
          ship: () => ({ ...stamp(2), courier: o.courier || value, resi: `BLM${Math.floor(1e8 + Math.random() * 9e8)}` }),
          keep: () => ({ cancelRequest: null, cancelRejected: true }),
          cancel: () => ({ cancelled: value, cancelRequest: null }),
        }[action]()
        const before = get().accounts
        try {
          set({ accounts: { ...accounts, [email]: { ...a, data: { ...a.data, orders: a.data.orders.map((x) => (x.id === id ? { ...x, ...patch } : x)) } } } })
        } catch {
          set({ accounts: before })
          return get().showToast('Penyimpanan penuh. Coba foto lebih kecil.')
        }
        if (action === 'cancel') get().moveStock(o.items, 1)
        get().showToast({ pack: 'Pesanan dikemas', ship: 'Pesanan dikirim', proof: 'Foto dikirim ke pelanggan', keep: 'Pembatalan ditolak', cancel: 'Pesanan dibatalkan' }[action])
      },
      // Tagihan kedaluwarsa: batalkan permanen dan kembalikan stok.
      sweepExpired: () => {
        const back = []
        const fix = (list) => list.map((o) => {
          if (o.paid !== false || o.cancelled || new Date(o.payStart).getTime() + PAY_LIMIT > Date.now()) return o
          back.push(...o.items)
          return { ...o, cancelled: 'Waktu pembayaran habis' }
        })
        const orders = fix(get().orders)
        const accounts = Object.fromEntries(Object.entries(get().accounts).map(([e, a]) => [e, a.data && e !== get().user?.email ? { ...a, data: { ...a.data, orders: fix(a.data.orders) } } : a]))
        if (back.length) { set({ orders, accounts }); get().moveStock(back, 1) }
      },

      removeFromCart: (key) => set({ cart: get().cart.filter((i) => i.key !== key) }),

      setDraft: (partial) => set({ draft: { ...get().draft, ...partial } }),
      resetDraft: () => set({ draft: emptyDraft() }),
      upsertDraftFlower: (sel) => {
        const flowers = get().draft.flowers
        const i = flowers.findIndex((f) => f.typeId === sel.typeId && f.colorId === sel.colorId)
        const next = i >= 0 ? flowers.map((f, j) => (j === i ? sel : f)) : [...flowers, sel]
        if (sel.qty > stemsLeft(sel.typeId, sel.colorId)) return get().showToast(`Stok ${FLOWER_BY_ID[sel.typeId].name.toLowerCase()} ${COLORS[sel.colorId].name.toLowerCase()} tinggal ${stemsLeft(sel.typeId, sel.colorId)}`)
        if (next.reduce((n, f) => n + f.qty, 0) > MAX_STEMS) return get().showToast(`Maksimal ${MAX_STEMS} tangkai`)
        set({ draft: { ...get().draft, flowers: next, layout: get().arrangeFlowers(next) } })
      },
      // Belum ditata pelanggan: selalu rapi simetris. Sudah ditata: posisinya dipertahankan.
      arrangeFlowers: (flowers) => {
        const l = reconcile(flowers, get().draft.layout)
        return get().draft.arranged ? l : tidy(l)
      },
      // Menata buket ikut memperbarui jumlah bunga dan harganya.
      setLayout: (layout) => set({ draft: { ...get().draft, arranged: true, layout, flowers: flowersFrom(layout, get().draft.flowers) } }),
      removeDraftFlower: (typeId, colorId) => {
        const flowers = get().draft.flowers.filter((f) => !(f.typeId === typeId && f.colorId === colorId))
        set({ draft: { ...get().draft, flowers, layout: get().arrangeFlowers(flowers) } })
      },

      setOrderCard: (card) => set({ orderCard: card }),

      setCheckout: (p) => set({ checkout: { ...get().checkout, ...p } }),

      placeOrder: (data) => {
        const now = new Date()
        get().moveStock(data.items, -1)
        const ymd = now.toISOString().slice(2, 10).replace(/-/g, '')
        const id = `BLM${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`
        const order = { ...data, id, createdAt: now.toISOString(), stage: 0, stageTimes: [now.toISOString()], paid: data.payment === 'cod', payStart: now.toISOString() }
        set({ orders: [order, ...get().orders], cart: get().checkout.buyNow ? get().cart : get().cart.filter((i) => !isSelected(i)), orderCard: null, checkout: { addrId: get().checkout.addrId, courier: get().checkout.courier, payment: get().checkout.payment, provider: get().checkout.provider } })
        return id
      },
      markPaid: (id) => set({ orders: get().orders.map((o) => (o.id === id ? { ...o, paid: true, paidAt: new Date().toISOString() } : o)) }),
      advanceOrder: (id) => {
        let msg = null
        set({
          orders: get().orders.map((o) => {
            if (o.id !== id || o.paid === false || o.cancelled || o.stage >= ORDER_STAGES.length - 1) return o
            const stage = o.stage + 1
            msg = `Status pesanan: ${ORDER_STAGES[stage].name}`
            return { ...o, stage, stageTimes: [...o.stageTimes, new Date().toISOString()] }
          }),
        })
        if (msg) get().showToast(msg)
      },

      // Sebelum dikemas langsung batal; setelah dikemas perlu persetujuan toko.
      cancelOrder: (id, reason) => {
        const o = get().orders.find((x) => x.id === id)
        if (!o || o.stage > 1 || o.cancelled) return
        const ask = o.stage === 1
        set({ orders: get().orders.map((x) => (x.id === id ? { ...x, ...(ask ? { cancelRequest: reason } : { cancelled: reason }) } : x)) })
        if (!ask) get().moveStock(o.items, 1)
        get().showToast(ask ? 'Permintaan batal dikirim ke toko' : 'Pesanan dibatalkan')
      },
      // Jawaban pelanggan atas foto buket. Revisi hanya satu kali.
      answerProof: (id, ok, note = '') => {
        const o = get().orders.find((x) => x.id === id)
        if (!o?.proof || proofState(o) !== 'wait' || (!ok && o.proof.revised)) return
        set({ orders: get().orders.map((x) => (x.id === id ? { ...x, proof: { ...o.proof, status: ok ? 'ok' : 'revise', note } } : x)) })
        get().showToast(ok ? 'Buket disetujui' : 'Permintaan revisi terkirim')
      },
      receiveOrder: (id) => { if (get().orders.find((o) => o.id === id)?.stage === 2) get().advanceOrder(id) },
      rateOrder: (id, rating, review = '') => {
        set({ orders: get().orders.map((o) => (o.id === id ? { ...o, rating, review: review.trim().slice(0, 300), reviewAt: new Date().toISOString() } : o)) })
        get().showToast('Terima kasih atas ulasanmu')
      },
      pushViewed: (id) => {
        const { accounts, user, viewed = [] } = get()
        if (accounts[user?.email]?.prefs?.history === false || viewed[0] === id) return
        set({ viewed: [id, ...viewed.filter((x) => x !== id)].slice(0, 30) })
      },
      clearViewed: () => set({ viewed: [] }),
      setPref: (k, v) => {
        const { accounts, user } = get()
        if (!accounts[user?.email]) return
        get().patchAccount(user.email, { prefs: { ...accounts[user.email].prefs, [k]: v } })
        if (k === 'history' && !v) set({ viewed: [] })
      },
      saveProfile: ({ name, ...p }) => {
        const before = get()
        const { accounts, user } = before
        const a = accounts[user.email]
        try {
          set({ accounts: { ...accounts, [user.email]: { ...a, ...(name && { name }), profile: { ...a.profile, ...p } } }, ...(name && { user: { ...user, name } }) })
        } catch (e) {
          set({ accounts, user })
          throw e
        }
      },
      deleteAccount: () => {
        const { accounts, user } = get()
        if (!accounts[user?.email] || accounts[user.email].demo) return
        const { [user.email]: _, ...rest } = accounts
        set({ ...blankData(), accounts: rest, user: null })
      },
      patchAccount: (email, p) => set({ accounts: { ...get().accounts, [email]: { ...get().accounts[email], ...p } } }),
      // Chat disimpan per pelanggan; toko cuma satu.
      sendChat: (text, ref) => {
        const { user, accounts } = get()
        const a = accounts[user?.email]
        if (!a || a.role === 'owner') return
        const at = new Date().toISOString()
        const chat = [...(a.chat || []), { from: 'c', text, at, ...(ref && { ref }) }]
        if (!a.chat?.length) chat.push({ from: 's', auto: true, at, text: 'Halo! Pesanmu sudah masuk. Toko akan membalas secepatnya.' })
        get().patchAccount(user.email, { chat: chat.slice(-200), readC: at })
      },
      replyChat: (email, text) => {
        const { user, accounts } = get()
        if (accounts[user?.email]?.role !== 'owner' || !accounts[email]) return
        const at = new Date().toISOString()
        get().patchAccount(email, { chat: [...(accounts[email].chat || []), { from: 's', text, at }].slice(-200), readS: at })
      },
      readChat: (email) => {
        const { user, accounts } = get()
        const key = email || user?.email
        if (accounts[key]?.chat?.length) get().patchAccount(key, { [email ? 'readS' : 'readC']: new Date().toISOString() })
      },
      replyReview: (email, id, text) => {
        const { user, accounts } = get()
        const a = accounts[email]
        if (accounts[user?.email]?.role !== 'owner' || !a?.data) return
        get().patchAccount(email, { data: { ...a.data, orders: a.data.orders.map((o) => (o.id === id ? { ...o, reviewReply: text } : o)) } })
        get().showToast('Balasan tersimpan')
      },
      // Masukkan lagi ke keranjang; hanya item ini yang tercentang.
      buyAgain: (id) => {
        get().selectAll(false)
        for (const i of get().orders.find((o) => o.id === id).items) {
          if (i.kind === 'custom') set({ cart: [...get().cart, { key: uid(), kind: 'custom', custom: i.custom, qty: i.qty }] })
          else get().addProductToCart(i.productId, i.qty)
        }
      },

      addMoment: (m) => set({ moments: [...get().moments, { ...m, id: uid() }] }),
      removeMoment: (id) => set({ moments: get().moments.filter((m) => m.id !== id) }),

      // Selalu ada tepat satu alamat utama.
      saveAddress: (a) => {
        const id = a.id || uid()
        const list = get().addresses
        const primary = !!a.primary || !list.some((x) => x.primary && x.id !== id)
        const next = { ...a, id, primary }
        const rest = (x) => (primary ? { ...x, primary: false } : x)
        set({ addresses: a.id ? list.map((x) => (x.id === id ? next : rest(x))) : [...list.map(rest), next] })
        return id
      },
      removeAddress: (id) => {
        const left = get().addresses.filter((a) => a.id !== id)
        if (left.length && !left.some((a) => a.primary)) left[0] = { ...left[0], primary: true }
        set({ addresses: left })
      },

      resetDemo: () => { set({ ...initialData(), onboarded: true }); applyShop(get().shop) },
    }),
    {
      name: 'bloome-demo-v1',
      partialize: ({ toast, ...rest }) =>
        Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')),
    },
  ),
)

// Akun yang sedang masuk; tamu dianggap belum masuk.
export const useOwner = () => useStore((s) => !!s.user?.email && Object.hasOwn(s.accounts, s.user.email) && s.accounts[s.user.email].role === 'owner')
export const useAccount = () => useStore((s) => (s.user?.email && Object.hasOwn(s.accounts, s.user.email) ? s.accounts[s.user.email] : null))

// Item terpilih secara bawaan, kecuali dilepas centangnya di keranjang.
export const isSelected = (i) => i.selected !== false

applyShop(useStore.getState().shop)
// Tab lain di browser yang sama ikut diperbarui.
window.addEventListener('storage', async (e) => {
  if (e.key !== 'bloome-demo-v1') return
  await useStore.persist.rehydrate()
  applyShop(useStore.getState().shop)
})

export const useCartCount = () => useStore((s) => s.cart.reduce((n, i) => n + i.qty, 0))
