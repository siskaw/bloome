import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ORDER_STAGES } from './data/catalog'

export const emptyDraft = () => ({ flowers: [], wrappingId: null, fillers: [], card: null })

const uid = () => Math.random().toString(36).slice(2, 9)

const initialData = () => ({
  onboarded: false,
  user: null,
  wishlist: [],
  cart: [],
  orders: [],
  moments: [],
  addresses: [],
  draft: emptyDraft(),
  orderCard: null,
})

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
      login: (user) => set({ user }),
      logout: () => set({ user: null }),

      toggleWishlist: (id) => {
        const has = get().wishlist.includes(id)
        set({ wishlist: has ? get().wishlist.filter((x) => x !== id) : [...get().wishlist, id] })
        get().showToast(has ? 'Dihapus dari wishlist' : 'Disimpan ke wishlist')
      },

      addProductToCart: (productId, qty = 1) => {
        const cart = get().cart
        const found = cart.find((i) => i.kind === 'product' && i.productId === productId)
        set({
          cart: found
            ? cart.map((i) => (i === found ? { ...i, qty: Math.min(10, i.qty + qty) } : i))
            : [...cart, { key: uid(), kind: 'product', productId, qty }],
        })
        get().showToast('Ditambahkan ke keranjang')
      },
      addCustomToCart: (custom) => {
        set({ cart: [...get().cart, { key: uid(), kind: 'custom', custom, qty: 1 }], draft: emptyDraft() })
        get().showToast('Custom bouquet masuk keranjang')
      },
      updateQty: (key, qty) => set({ cart: get().cart.map((i) => (i.key === key ? { ...i, qty } : i)) }),
      removeFromCart: (key) => set({ cart: get().cart.filter((i) => i.key !== key) }),

      setDraft: (partial) => set({ draft: { ...get().draft, ...partial } }),
      resetDraft: () => set({ draft: emptyDraft() }),
      upsertDraftFlower: (sel) => {
        const flowers = get().draft.flowers
        const i = flowers.findIndex((f) => f.typeId === sel.typeId && f.colorId === sel.colorId)
        const next = i >= 0 ? flowers.map((f, j) => (j === i ? sel : f)) : [...flowers, sel]
        set({ draft: { ...get().draft, flowers: next } })
      },
      removeDraftFlower: (typeId, colorId) =>
        set({
          draft: {
            ...get().draft,
            flowers: get().draft.flowers.filter((f) => !(f.typeId === typeId && f.colorId === colorId)),
          },
        }),

      setOrderCard: (card) => set({ orderCard: card }),

      placeOrder: (data) => {
        const now = new Date()
        const ymd = now.toISOString().slice(2, 10).replace(/-/g, '')
        const id = `BLM${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`
        const order = { ...data, id, createdAt: now.toISOString(), stage: 0, stageTimes: [now.toISOString()] }
        set({ orders: [order, ...get().orders], cart: [], orderCard: null })
        return id
      },
      advanceOrder: (id) => {
        let msg = null
        set({
          orders: get().orders.map((o) => {
            if (o.id !== id || o.stage >= ORDER_STAGES.length - 1) return o
            const stage = o.stage + 1
            msg = `Status pesanan: ${ORDER_STAGES[stage].name}`
            return { ...o, stage, stageTimes: [...o.stageTimes, new Date().toISOString()] }
          }),
        })
        if (msg) get().showToast(msg)
      },

      addMoment: (m) => set({ moments: [...get().moments, { ...m, id: uid() }] }),
      removeMoment: (id) => set({ moments: get().moments.filter((m) => m.id !== id) }),

      addAddress: (a) => {
        const exists = get().addresses.some((x) => x.address === a.address && x.recipient === a.recipient)
        if (!exists) set({ addresses: [...get().addresses, { ...a, id: uid() }] })
      },
      removeAddress: (id) => set({ addresses: get().addresses.filter((a) => a.id !== id) }),

      resetDemo: () => set({ ...initialData(), onboarded: true }),
    }),
    {
      name: 'bloome-demo-v1',
      partialize: ({ toast, ...rest }) =>
        Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')),
    },
  ),
)

export const useCartCount = () => useStore((s) => s.cart.reduce((n, i) => n + i.qty, 0))
