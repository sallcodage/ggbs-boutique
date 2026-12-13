import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertTriangle, Boxes, ExternalLink, LayoutDashboard, Loader2, LogOut, Pencil, Plus, Receipt, Tag, Tags, Trash2, X,
} from 'lucide-react'
import logo from '../../assets/logo.png'
import { ADMIN_PATH } from '../../config'
import { adminApi, errorMessage } from '../../services/api'
import { useAuth } from '../../store/auth'
import { fcfa, waLink } from '../../utils/format'
import { Seo, Spinner } from '../../components/ui'
import { WhatsAppIcon } from '../../components/icons'

function useNoIndex() {
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'; m.content = 'noindex, nofollow'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])
}

const input = 'w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 outline-none text-sm'
const btn = 'inline-flex items-center gap-2 bg-brand-orange text-white font-semibold px-4 py-2.5 rounded-xl hover:brightness-110 transition disabled:opacity-50 text-sm'

function useLoad(fn, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const reload = () => fn().then(setData).catch((e) => setError(errorMessage(e)))
  useEffect(() => { reload() }, deps) // eslint-disable-line
  return { data, error, reload, setData }
}

const ErrorBox = ({ children }) => children ? <p className="flex gap-2 text-sm text-red-700 bg-red-50 p-3 rounded-xl"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />{children}</p> : null

/* ---------------- Connexion ---------------- */
export function AdminLogin() {
  useNoIndex()
  const [f, setF] = useState({ username: '', password: '' })
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const setTokens = useAuth((s) => s.setTokens)
  const navigate = useNavigate()
  const loc = useLocation()
  const submit = async (e) => {
    e.preventDefault()
    if (!f.username || !f.password) return setErr('Identifiant et mot de passe requis.')
    setLoading(true); setErr('')
    try {
      const d = await adminApi.login(f.username, f.password)
      setTokens(d.access, d.refresh)
      navigate(loc.state?.from || ADMIN_PATH, { replace: true })
    } catch (e2) {
      setErr(e2.response?.status === 401 ? 'Identifiants incorrects.' : errorMessage(e2))
    } finally { setLoading(false) }
  }
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-navy to-navy-700 px-4">
      <Seo title="Connexion administrateur" />
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-7 space-y-4 animate-fadeUp">
        <img src={logo} alt="GGBS Boutique" className="h-16 mx-auto" />
        <h1 className="text-center font-bold text-navy text-xl">Espace administrateur</h1>
        <input className={input} placeholder="Identifiant" autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} aria-label="Identifiant" />
        <input className={input} type="password" placeholder="Mot de passe" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} aria-label="Mot de passe" />
        <ErrorBox>{err}</ErrorBox>
        <button disabled={loading} className={`${btn} w-full justify-center py-3`}>{loading && <Loader2 className="w-4 h-4 animate-spin" />} Se connecter</button>
        <Link to="/" className="block text-center text-sm text-slate-500 hover:text-brand-orange">← Retour au site</Link>
      </form>
    </div>
  )
}

/* ---------------- Mise en page protégée ---------------- */
const MENU = [
  { to: ADMIN_PATH, end: true, icon: LayoutDashboard, label: 'Tableau de bord' },
  { to: `${ADMIN_PATH}/produits`, icon: Boxes, label: 'Produits' },
  { to: `${ADMIN_PATH}/categories`, icon: Tags, label: 'Catégories' },
  { to: `${ADMIN_PATH}/commandes`, icon: Receipt, label: 'Commandes' },
  { to: `${ADMIN_PATH}/promotions`, icon: Tag, label: 'Promotions' },
]

export function AdminLayout() {
  useNoIndex()
  const access = useAuth((s) => s.access)
  const logout = useAuth((s) => s.logout)
  const loc = useLocation()
  if (!access) return <Navigate to={`${ADMIN_PATH}/connexion`} replace state={{ from: loc.pathname }} />
  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className="lg:w-60 bg-navy text-white lg:min-h-screen lg:sticky lg:top-0 flex lg:flex-col">
        <div className="hidden lg:block p-5"><div className="bg-white rounded-xl p-2"><img src={logo} alt="GGBS Boutique" className="h-10 mx-auto" /></div></div>
        <nav className="flex lg:flex-col gap-1 p-2 lg:p-3 overflow-x-auto flex-1">
          {MENU.map(({ to, end, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm whitespace-nowrap transition ${isActive ? 'bg-brand-orange text-white' : 'text-white/80 hover:bg-white/10'}`}>
              <Icon className="w-5 h-5" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex lg:flex-col gap-1 p-2 lg:p-3">
          <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/80 hover:bg-white/10"><ExternalLink className="w-5 h-5" /><span className="hidden sm:inline">Voir le site</span></Link>
          <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/80 hover:bg-white/10"><LogOut className="w-5 h-5" /><span className="hidden sm:inline">Déconnexion</span></button>
        </div>
      </aside>
      <main className="flex-1 p-4 sm:p-8 min-w-0"><Outlet /></main>
    </div>
  )
}

const Title = ({ children, action }) => (
  <div className="flex items-center justify-between gap-3 mb-6"><h1 className="text-2xl font-extrabold text-navy">{children}</h1>{action}</div>
)

/* ---------------- Tableau de bord ---------------- */
export function Dashboard() {
  const { data, error } = useLoad(adminApi.dashboard)
  const orders = useLoad(() => adminApi.orders())
  const stats = data && [
    ['Produits', data.total_products, Boxes],
    ['Produits disponibles', data.available_products, Boxes],
    ['En rupture de stock', data.out_of_stock, AlertTriangle],
    ['Commandes', data.total_orders, Receipt],
    ['Nouvelles commandes', data.new_orders, Receipt],
    ['CA des commandes enregistrées', fcfa(data.revenue), Tag],
  ]
  return (
    <>
      <Seo title="Tableau de bord" />
      <Title>Tableau de bord</Title>
      <ErrorBox>{error}</ErrorBox>
      {!data && !error ? <Spinner /> : stats && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map(([label, value, Icon], k) => (
            <div key={label} className="bg-white rounded-2xl p-5 shadow-card animate-fadeUp" style={{ animationDelay: `${k * 60}ms` }}>
              <Icon className="w-6 h-6 text-brand-orange" />
              <p className="mt-3 text-2xl font-extrabold text-navy">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500 mt-3">Le chiffre d’affaires exclut les commandes annulées ; une commande enregistrée n’est pas forcément payée.</p>
      <h2 className="mt-8 mb-3 font-bold text-navy">Dernières commandes</h2>
      <OrdersTable orders={(orders.data || []).slice(0, 5)} onChange={orders.reload} />
    </>
  )
}

/* ---------------- Produits ---------------- */
function ProductForm({ product, categories, onClose, onSaved }) {
  const [f, setF] = useState({
    name: product?.name || '', subtitle: product?.subtitle || '', description: product?.description || '',
    category: product?.category || categories[0]?.id || '', price: product?.price || '', promo_price: product?.promo_price || '',
    stock: product?.stock ?? 0, is_active: product?.is_active ?? true, is_featured: product?.is_featured ?? false,
  })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(product?.image_url || '')
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)
  const pick = (e) => {
    const fl = e.target.files[0]
    if (!fl) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(fl.type)) return setErr('Formats acceptés : JPG, PNG, WEBP.')
    if (fl.size > 5 * 1024 * 1024) return setErr('Image trop lourde (5 Mo maximum).')
    setErr(''); setFile(fl); setPreview(URL.createObjectURL(fl))
  }
  const save = async (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.price) return setErr('Nom et prix obligatoires.')
    if (f.promo_price && Number(f.promo_price) >= Number(f.price)) return setErr('Le prix promotionnel doit être inférieur au prix initial.')
    if (!product && !file) return setErr('Ajoutez une photo du produit.')
    const fd = new FormData()
    Object.entries(f).forEach(([k, v]) => fd.append(k, v === null ? '' : v))
    if (file) fd.append('image', file)
    setSaving(true); setErr('')
    try { await adminApi.saveProduct(product?.slug, fd); onSaved() } catch (e2) { setErr(errorMessage(e2)) } finally { setSaving(false) }
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return (
    <div className="fixed inset-0 z-50 bg-navy/50 grid place-items-center p-4 overflow-y-auto" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl bg-white rounded-3xl p-6 space-y-4 animate-fadeUp my-8">
        <div className="flex justify-between items-center"><h2 className="font-bold text-navy text-lg">{product ? 'Modifier le produit' : 'Nouveau produit'}</h2><button type="button" onClick={onClose} aria-label="Fermer"><X className="w-5 h-5" /></button></div>
        <div className="grid sm:grid-cols-[180px_1fr] gap-4">
          <label className="block cursor-pointer">
            <div className="aspect-square rounded-2xl bg-brand-cream border-2 border-dashed border-slate-200 overflow-hidden grid place-items-center text-sm text-slate-500">
              {preview ? <img src={preview} alt="Aperçu" className="w-full h-full object-contain" /> : 'Ajouter une photo'}
            </div>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} />
            <span className="text-xs text-slate-500">JPG/PNG/WEBP, 5 Mo max. L’original est conservé, une version web optimisée est générée.</span>
          </label>
          <div className="space-y-3">
            <input className={input} placeholder="Nom du produit *" value={f.name} onChange={set('name')} />
            <input className={input} placeholder="Sous-titre (ex. Huile parfumée – 10 ml)" value={f.subtitle} onChange={set('subtitle')} />
            <select className={input} value={f.category} onChange={set('category')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs text-slate-500">Prix initial *<input type="number" min="1" className={input} value={f.price} onChange={set('price')} /></label>
              <label className="text-xs text-slate-500">Prix promo<input type="number" min="0" className={input} value={f.promo_price} onChange={set('promo_price')} /></label>
              <label className="text-xs text-slate-500">Stock<input type="number" min="0" className={input} value={f.stock} onChange={set('stock')} /></label>
            </div>
          </div>
        </div>
        <textarea className={input} rows={3} placeholder="Description" value={f.description} onChange={set('description')} />
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.is_active} onChange={set('is_active')} className="accent-brand-orange w-4 h-4" /> Actif (visible)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} className="accent-brand-orange w-4 h-4" /> Produit phare</label>
        </div>
        <ErrorBox>{err}</ErrorBox>
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="px-4 py-2.5 text-sm text-slate-600">Annuler</button><button disabled={saving} className={btn}>{saving && <Loader2 className="w-4 h-4 animate-spin" />} Enregistrer</button></div>
      </form>
    </div>
  )
}

export function AdminProducts() {
  const products = useLoad(adminApi.products)
  const cats = useLoad(adminApi.categories)
  const [editing, setEditing] = useState(undefined) // undefined = fermé, null = nouveau
  const [err, setErr] = useState('')
  const patch = async (p, data) => {
    try { const u = await adminApi.patchProduct(p.slug, data); products.setData(products.data.map((x) => (x.id === p.id ? u : x))) } catch (e) { setErr(errorMessage(e)) }
  }
  const del = async (p) => {
    if (!window.confirm(`Supprimer « ${p.name} » ?`)) return
    try { await adminApi.deleteProduct(p.slug); products.reload() } catch (e) { setErr(errorMessage(e)) }
  }
  return (
    <>
      <Seo title="Produits" />
      <Title action={<button onClick={() => setEditing(null)} className={btn} disabled={!cats.data?.length}><Plus className="w-4 h-4" /> Ajouter</button>}>Produits</Title>
      <ErrorBox>{products.error || err}</ErrorBox>
      {!products.data ? <Spinner /> : (
        <div className="bg-white rounded-2xl shadow-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500"><tr>{['Produit', 'Catégorie', 'Prix', 'Promo', 'Stock', 'Actif', 'Phare', ''].map((h) => <th key={h} className="px-3 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {products.data.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-3 py-2"><div className="flex items-center gap-3"><img src={p.image_url} alt="" className="w-12 h-10 rounded-lg object-cover bg-brand-cream" /><span className="font-medium text-navy">{p.name}</span></div></td>
                  <td className="px-3">{p.category_name}</td>
                  <td className="px-3 whitespace-nowrap">{fcfa(p.price)}</td>
                  <td className="px-3 whitespace-nowrap text-brand-orange">{p.promo_price ? fcfa(p.promo_price) : '—'}</td>
                  <td className="px-3"><input type="number" min="0" defaultValue={p.stock} onBlur={(e) => Number(e.target.value) !== p.stock && patch(p, { stock: Number(e.target.value) })}
                    className={`w-20 px-2 py-1 rounded-lg border ${p.stock === 0 ? 'border-red-300 bg-red-50' : 'border-slate-200'}`} aria-label={`Stock ${p.name}`} /></td>
                  <td className="px-3"><input type="checkbox" checked={p.is_active} onChange={(e) => patch(p, { is_active: e.target.checked })} className="accent-brand-orange w-4 h-4" aria-label="Actif" /></td>
                  <td className="px-3"><input type="checkbox" checked={p.is_featured} onChange={(e) => patch(p, { is_featured: e.target.checked })} className="accent-brand-orange w-4 h-4" aria-label="Phare" /></td>
                  <td className="px-3 whitespace-nowrap">
                    <button onClick={() => setEditing(p)} className="p-2 text-navy hover:text-brand-orange" aria-label="Modifier"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => del(p)} className="p-2 text-slate-400 hover:text-red-600" aria-label="Supprimer"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing !== undefined && cats.data && <ProductForm product={editing} categories={cats.data} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); products.reload() }} />}
    </>
  )
}

/* ---------------- Catégories ---------------- */
export function AdminCategories() {
  const cats = useLoad(adminApi.categories)
  const [form, setForm] = useState({ name: '', description: '' })
  const [err, setErr] = useState('')
  const add = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    try { await adminApi.saveCategory(null, form); setForm({ name: '', description: '' }); cats.reload() } catch (e2) { setErr(errorMessage(e2)) }
  }
  const update = async (c, data) => { try { await adminApi.saveCategory(c.slug, data); cats.reload() } catch (e) { setErr(errorMessage(e)) } }
  const del = async (c) => {
    if (!window.confirm(`Supprimer la catégorie « ${c.name} » ?`)) return
    try { await adminApi.deleteCategory(c.slug); cats.reload() } catch (e) { setErr(e.response?.status === 500 || e.response?.status === 400 ? 'Impossible : des produits utilisent cette catégorie.' : errorMessage(e)) }
  }
  return (
    <>
      <Seo title="Catégories" />
      <Title>Catégories</Title>
      <form onSubmit={add} className="bg-white rounded-2xl shadow-card p-4 flex flex-col sm:flex-row gap-2 mb-4">
        <input className={input} placeholder="Nom de la catégorie" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={input} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className={btn}><Plus className="w-4 h-4" /> Ajouter</button>
      </form>
      <ErrorBox>{cats.error || err}</ErrorBox>
      <ul className="space-y-2">
        {(cats.data || []).map((c) => (
          <li key={c.id} className="bg-white rounded-2xl shadow-card p-4 flex flex-wrap items-center gap-3">
            <input defaultValue={c.name} onBlur={(e) => e.target.value !== c.name && update(c, { name: e.target.value })} className={`${input} sm:w-56 font-semibold text-navy`} aria-label="Nom" />
            <span className="text-sm text-slate-500 flex-1">{c.product_count} produit(s) actif(s)</span>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={c.is_active} onChange={(e) => update(c, { is_active: e.target.checked })} className="accent-brand-orange w-4 h-4" /> Active</label>
            <button onClick={() => del(c)} className="p-2 text-slate-400 hover:text-red-600" aria-label="Supprimer"><Trash2 className="w-4 h-4" /></button>
          </li>
        ))}
      </ul>
    </>
  )
}

/* ---------------- Commandes ---------------- */
const STATUSES = [['nouvelle', 'Nouvelle'], ['confirmee', 'Confirmée'], ['en_livraison', 'En livraison'], ['livree', 'Livrée'], ['annulee', 'Annulée']]
const statusColor = { nouvelle: 'bg-blue-50 text-blue-700', confirmee: 'bg-amber-50 text-amber-800', en_livraison: 'bg-violet-50 text-violet-700', livree: 'bg-emerald-50 text-emerald-700', annulee: 'bg-red-50 text-red-700' }

const customerWa = (o) => {
  const digits = o.phone.replace(/\D/g, '')
  const intl = digits.startsWith('221') ? digits : `221${digits}`
  return `https://wa.me/${intl}?text=${encodeURIComponent(`Bonjour ${o.customer_name}, ici GGBS Boutique au sujet de votre commande ${o.reference}.`)}`
}

function OrdersTable({ orders, onChange }) {
  const [open, setOpen] = useState(null)
  const [err, setErr] = useState('')
  const setStatus = async (o, s) => { try { await adminApi.setOrderStatus(o.id, s); onChange() } catch (e) { setErr(errorMessage(e)) } }
  if (!orders.length) return <p className="text-sm text-slate-500 bg-white rounded-2xl p-6 shadow-card">Aucune commande.</p>
  return (
    <div className="space-y-2">
      <ErrorBox>{err}</ErrorBox>
      {orders.map((o) => (
        <div key={o.id} className="bg-white rounded-2xl shadow-card">
          <div className="p-4 flex flex-wrap items-center gap-3 cursor-pointer" onClick={() => setOpen(open === o.id ? null : o.id)}>
            <b className="text-navy">{o.reference}</b>
            <span className="text-sm">{o.customer_name}</span>
            <span className="text-xs text-slate-500">{new Date(o.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
            <span className="ml-auto font-bold text-brand-orange">{fcfa(o.total)}</span>
            <select value={o.status} onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(o, e.target.value)}
              className={`text-xs font-semibold rounded-full px-3 py-1.5 border-0 ${statusColor[o.status]}`} aria-label="Statut">
              {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          {open === o.id && (
            <div className="border-t px-4 py-3 text-sm grid sm:grid-cols-2 gap-4 animate-fadeUp">
              <div>
                <p><b>Téléphone :</b> {o.phone}</p><p><b>Adresse :</b> {o.address}</p>{o.note && <p><b>Note :</b> {o.note}</p>}
                <a href={customerWa(o)}
                  target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 text-wa font-semibold"><WhatsAppIcon className="w-4 h-4" /> Contacter le client</a>
              </div>
              <ul>{o.items.map((it) => <li key={it.id} className="flex justify-between"><span>{it.quantity} × {it.product_name}</span><span>{fcfa(it.subtotal)}</span></li>)}</ul>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function AdminOrders() {
  const [status, setStatus] = useState('')
  const orders = useLoad(() => adminApi.orders(status), [status])
  return (
    <>
      <Seo title="Commandes" />
      <Title>Commandes</Title>
      <div className="flex gap-2 overflow-x-auto mb-4">
        {[['', 'Toutes'], ...STATUSES].map(([v, l]) => (
          <button key={v} onClick={() => setStatus(v)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${status === v ? 'bg-navy text-white' : 'bg-white text-navy shadow-card'}`}>{l}</button>
        ))}
      </div>
      <ErrorBox>{orders.error}</ErrorBox>
      {!orders.data ? <Spinner /> : <OrdersTable orders={orders.data} onChange={orders.reload} />}
      <p className="text-xs text-slate-500 mt-3">Annuler une commande restitue automatiquement le stock réservé.</p>
    </>
  )
}

/* ---------------- Promotions ---------------- */
function PromoEditor({ promo, categories, onSaved }) {
  const [f, setF] = useState(promo || { title: 'Promotion de décembre', start_date: '', end_date: '', is_active: false, lines: [] })
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)
  const setLine = (i, k, v) => setF({ ...f, lines: f.lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)) })
  const save = async (e) => {
    e.preventDefault(); setErr(''); setOk(false)
    if (!f.start_date || !f.end_date) return setErr('Dates obligatoires.')
    try {
      await adminApi.savePromotion(promo?.id, { ...f, lines: f.lines.map(({ category, old_price, new_price }) => ({ category, old_price: Number(old_price), new_price: Number(new_price) })) })
      setOk(true); onSaved()
    } catch (e2) { setErr(errorMessage(e2)) }
  }
  return (
    <form onSubmit={save} className="bg-white rounded-2xl shadow-card p-5 space-y-3">
      <div className="flex flex-wrap gap-3 items-center">
        <input className={`${input} flex-1 min-w-[200px] font-semibold`} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} aria-label="Titre" />
        <label className="flex items-center gap-2 text-sm font-medium">
          <span className={`relative w-11 h-6 rounded-full transition ${f.is_active ? 'bg-brand-orange' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${f.is_active ? 'left-[22px]' : 'left-0.5'}`} />
          </span>
          <input type="checkbox" className="sr-only" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} />
          {f.is_active ? 'Activée' : 'Désactivée'}
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-slate-500">Début<input type="date" className={input} value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} /></label>
        <label className="text-xs text-slate-500">Fin<input type="date" className={input} value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} /></label>
      </div>
      <p className="text-sm font-semibold text-navy">Tarifs affichés sur la bannière</p>
      {f.lines.map((l, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
          <select className={input} value={l.category} onChange={(e) => setLine(i, 'category', Number(e.target.value))}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input type="number" className={input} placeholder="Ancien prix" value={l.old_price} onChange={(e) => setLine(i, 'old_price', e.target.value)} />
          <input type="number" className={input} placeholder="Nouveau prix" value={l.new_price} onChange={(e) => setLine(i, 'new_price', e.target.value)} />
          <button type="button" onClick={() => setF({ ...f, lines: f.lines.filter((_, j) => j !== i) })} className="p-2 text-slate-400 hover:text-red-600" aria-label="Retirer"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
      <button type="button" onClick={() => setF({ ...f, lines: [...f.lines, { category: categories[0]?.id, old_price: '', new_price: '' }] })} className="text-sm text-brand-orange font-semibold">+ Ajouter un tarif</button>
      <p className="text-xs text-slate-500">Les prix promotionnels des produits (champ « Prix promo ») ne s’appliquent que lorsque la promotion est activée et dans ses dates.</p>
      <ErrorBox>{err}</ErrorBox>
      {ok && <p className="text-sm text-emerald-700">Promotion enregistrée.</p>}
      <button className={btn}>Enregistrer</button>
    </form>
  )
}

export function AdminPromotions() {
  const promos = useLoad(adminApi.promotions)
  const cats = useLoad(adminApi.categories)
  const [creating, setCreating] = useState(false)
  if (!promos.data || !cats.data) return <Spinner />
  return (
    <>
      <Seo title="Promotions" />
      <Title action={<button onClick={() => setCreating(true)} className={btn}><Plus className="w-4 h-4" /> Nouvelle</button>}>Promotions</Title>
      <ErrorBox>{promos.error}</ErrorBox>
      <div className="space-y-4">
        {creating && <PromoEditor categories={cats.data} onSaved={() => { setCreating(false); promos.reload() }} />}
        {promos.data.map((p) => <PromoEditor key={p.id} promo={p} categories={cats.data} onSaved={promos.reload} />)}
      </div>
    </>
  )
}
