import axios from 'axios'
import { API_URL } from '../config'
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_PROMOTION } from '../data/fallback'
import { useAuth } from '../store/auth'

// Le serveur gratuit Render peut mettre ~1 min à se réveiller
export const http = axios.create({ baseURL: `${API_URL}/api`, timeout: 70000 })
const DEMO_FALLBACK = import.meta.env.VITE_DEMO_FALLBACK === 'true'

http.interceptors.request.use((cfg) => {
  const token = useAuth.getState().access
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// Rafraîchissement automatique du jeton JWT
http.interceptors.response.use(
  (r) => r,
  async (error) => {
    const { config, response } = error
    const { refresh, setTokens, logout } = useAuth.getState()
    if (response?.status === 401 && refresh && !config._retry && !config.url.includes('/auth/')) {
      config._retry = true
      try {
        const { data } = await axios.post(`${API_URL}/api/auth/refresh/`, { refresh })
        setTokens(data.access, data.refresh || refresh)
        config.headers.Authorization = `Bearer ${data.access}`
        return http(config)
      } catch {
        logout()
      }
    }
    return Promise.reject(error)
  },
)

/** Message d'erreur lisible depuis une réponse DRF */
export function errorMessage(err) {
  const d = err?.response?.data
  if (!d) return "Connexion au serveur impossible. Vérifiez votre réseau."
  if (typeof d === 'string') return d
  if (d.detail) return d.detail
  return Object.entries(d)
    .map(([k, v]) => `${k === 'non_field_errors' ? '' : k + ' : '}${[].concat(v).join(' ')}`)
    .join(' — ')
}

// ---------- Mode aperçu : bascule sur le catalogue local si l'API ne répond pas ----------
let offline = false
export const isOffline = () => offline
export const isDemo = DEMO_FALLBACK

async function withFallback(call, fallback) {
  try {
    const r = await call()
    offline = false
    return r.data
  } catch (e) {
    if (!e.response && DEMO_FALLBACK) { offline = true; window.dispatchEvent(new Event('ggbs:offline')); return fallback() }
    throw e
  }
}

function filterLocal({ category, search, ordering, featured }) {
  let list = [...FALLBACK_PRODUCTS]
  if (category) list = list.filter((p) => p.category_slug === category)
  if (featured) list = list.filter((p) => p.is_featured)
  if (search) {
    const q = search.toLowerCase()
    list = list.filter((p) => `${p.name} ${p.subtitle} ${p.category_name}`.toLowerCase().includes(q))
  }
  if (ordering === 'price') list.sort((a, b) => a.current_price - b.current_price)
  if (ordering === '-price') list.sort((a, b) => b.current_price - a.current_price)
  if (ordering === '-created_at') list.sort((a, b) => b.created_at.localeCompare(a.created_at))
  return list
}

export const shopApi = {
  products: (p = {}) =>
    withFallback(
      () => http.get('/products/', { params: {
        category__slug: p.category || undefined, search: p.search || undefined,
        ordering: p.ordering || undefined, is_featured: p.featured ? true : undefined,
      } }),
      () => filterLocal(p),
    ),
  product: (slug) =>
    withFallback(() => http.get(`/products/${slug}/`), () => {
      const f = FALLBACK_PRODUCTS.find((x) => x.slug === slug)
      if (!f) throw Object.assign(new Error('404'), { response: { status: 404 } })
      return f
    }),
  categories: () => withFallback(() => http.get('/categories/'), () => FALLBACK_CATEGORIES),
  promotion: () => withFallback(() => http.get('/promotion/current/'), () => FALLBACK_PROMOTION),
  createOrder: (payload) => http.post('/orders/', payload).then((r) => r.data),
}

export const adminApi = {
  login: (username, password) => http.post('/auth/login/', { username, password }).then((r) => r.data),
  dashboard: () => http.get('/admin/dashboard/').then((r) => r.data),
  products: () => http.get('/products/', { params: { ordering: '-created_at' } }).then((r) => r.data),
  saveProduct: (slug, formData) =>
    (slug ? http.patch(`/products/${slug}/`, formData) : http.post('/products/', formData)).then((r) => r.data),
  patchProduct: (slug, data) => http.patch(`/products/${slug}/`, data).then((r) => r.data),
  deleteProduct: (slug) => http.delete(`/products/${slug}/`),
  categories: () => http.get('/categories/').then((r) => r.data),
  saveCategory: (slug, data) => (slug ? http.patch(`/categories/${slug}/`, data) : http.post('/categories/', data)).then((r) => r.data),
  deleteCategory: (slug) => http.delete(`/categories/${slug}/`),
  orders: (status) => http.get('/orders/', { params: { status: status || undefined } }).then((r) => r.data),
  setOrderStatus: (id, status) => http.patch(`/orders/${id}/`, { status }).then((r) => r.data),
  promotions: () => http.get('/promotions/').then((r) => r.data),
  savePromotion: (id, data) => (id ? http.patch(`/promotions/${id}/`, data) : http.post('/promotions/', data)).then((r) => r.data),
}
