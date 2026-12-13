import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// Stockage tolérant : certains navigateurs/iframes bloquent localStorage
const safeStorage = createJSONStorage(() => {
  try {
    localStorage.setItem('__t', '1'); localStorage.removeItem('__t')
    return localStorage
  } catch {
    const mem = {}
    return { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
  }
})

const snapshot = (p) => ({
  id: p.id, slug: p.slug, name: p.name, image_url: p.image_url, subtitle: p.subtitle,
  price: p.price, current_price: p.current_price, stock: p.stock,
})

export const useCart = create(
  persist(
    (set, get) => ({
      items: [], // { product, quantity }
      bump: 0, // déclenche l'animation du badge
      add: (product, qty = 1) => {
        const items = [...get().items]
        const i = items.findIndex((it) => it.product.id === product.id)
        const max = product.stock ?? 50
        if (i >= 0) items[i] = { ...items[i], product: snapshot(product), quantity: Math.min(items[i].quantity + qty, max) }
        else items.push({ product: snapshot(product), quantity: Math.min(qty, max) })
        set({ items, bump: get().bump + 1 })
      },
      setQty: (id, qty) =>
        set({ items: get().items.map((it) => (it.product.id === id ? { ...it, quantity: Math.max(1, Math.min(qty, it.product.stock ?? 50)) } : it)) }),
      remove: (id) => set({ items: get().items.filter((it) => it.product.id !== id) }),
      clear: () => set({ items: [] }),
    }),
    { name: 'ggbs-cart', storage: safeStorage, partialize: (s) => ({ items: s.items }) },
  ),
)

export const cartCount = (items) => items.reduce((n, it) => n + it.quantity, 0)
export const cartTotal = (items) => items.reduce((n, it) => n + it.quantity * it.product.current_price, 0)

export const useFavorites = create(
  persist(
    (set, get) => ({
      items: [],
      toggle: (p) => {
        const has = get().items.some((x) => x.id === p.id)
        set({ items: has ? get().items.filter((x) => x.id !== p.id) : [...get().items, snapshot(p)] })
      },
      has: (id) => get().items.some((x) => x.id === id),
    }),
    { name: 'ggbs-favoris', storage: safeStorage },
  ),
)

export const useToast = create((set) => ({
  message: null,
  show: (message) => {
    set({ message })
    clearTimeout(window.__ggbsToast)
    window.__ggbsToast = setTimeout(() => set({ message: null }), 2600)
  },
}))
