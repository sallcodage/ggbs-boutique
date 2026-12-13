import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react'
import { errorMessage, isDemo, isOffline, shopApi } from '../services/api'
import { cartTotal, useCart } from '../store/shop'
import { fcfa, orderMessage, waLink } from '../utils/format'
import { PageHeader, Seo } from '../components/ui'
import { WhatsAppIcon } from '../components/icons'

const PHONE_RE = /^(\+?221)?\s?7[05678]\s?\d{3}\s?\d{2}\s?\d{2}$/

function validate(f) {
  const e = {}
  if (f.customer_name.trim().length < 2) e.customer_name = 'Indiquez votre nom complet.'
  if (!PHONE_RE.test(f.phone.trim())) e.phone = 'Numéro sénégalais invalide (ex. 77 123 45 67).'
  if (f.address.trim().length < 4) e.address = 'Précisez votre adresse de livraison (quartier, ville).'
  return e
}

export default function Checkout() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const cart = useCart((s) => s.items)
  const buyNow = state?.buyNow
  const items = buyNow || cart
  const total = useMemo(() => cartTotal(items), [items])
  const [f, setF] = useState({ customer_name: '', phone: '', address: '', note: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [apiError, setApiError] = useState('')

  if (!items.length) return <Navigate to="/panier" replace />

  const field = (k) => ({
    value: f[k],
    onChange: (e) => { setF({ ...f, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }) },
    'aria-invalid': !!errors[k],
    className: `w-full mt-1 px-4 py-3 rounded-xl border outline-none transition focus:ring-2 focus:ring-brand-orange/25 ${errors[k] ? 'border-red-400' : 'border-slate-200 focus:border-brand-orange'}`,
  })

  const submit = async (e) => {
    e.preventDefault()
    const v = validate(f)
    setErrors(v)
    if (Object.keys(v).length) return
    setSending(true); setApiError('')
    const lines = items.map((it) => ({ product_name: it.product.name, unit_price: it.product.current_price, quantity: it.quantity }))
    try {
      if (isOffline()) throw Object.assign(new Error('offline'), { offline: true })
      // 1) Enregistrement en base (prix recalculés côté serveur)
      const order = await shopApi.createOrder({ ...f, items: items.map((it) => ({ product: it.product.id, quantity: it.quantity })) })
      // 2) Redirection vers la page de confirmation, qui ouvre WhatsApp
      navigate('/commande/confirmee', { replace: true, state: { order, url: waLink(orderMessage(order)), clearCart: !buyNow } })
    } catch (err) {
      if (err.offline || (!err.response && isDemo)) {
        const url = waLink(orderMessage({ ...f, items: lines, total }))
        navigate('/commande/confirmee', { replace: true, state: { order: null, url, offline: true } })
      } else setApiError(errorMessage(err))
    } finally { setSending(false) }
  }

  return (
    <>
      <Seo title="Commande" />
      <PageHeader title="Finaliser ma commande" subtitle="Votre commande est enregistrée puis envoyée sur WhatsApp pour confirmation." />
      <div className="max-w-[1100px] mx-auto px-4 sm:px-7 py-8 grid lg:grid-cols-[1fr_380px] gap-6 items-start">
        <form onSubmit={submit} noValidate className="bg-white rounded-2xl shadow-card p-5 sm:p-7 space-y-4 animate-fadeUp">
          <h2 className="font-bold text-navy text-lg">Vos informations</h2>
          {[
            ['customer_name', 'Nom complet', 'text', 'Ex. Awa Ndiaye', 'name'],
            ['phone', 'Numéro de téléphone', 'tel', 'Ex. 77 123 45 67', 'tel'],
            ['address', 'Adresse de livraison', 'text', 'Quartier, ville (ex. Diamniadio, Pôle urbain)', 'street-address'],
          ].map(([k, label, type, ph, ac]) => (
            <label key={k} className="block">
              <span className="text-sm font-medium text-navy">{label} <span className="text-brand-orange">*</span></span>
              <input type={type} placeholder={ph} autoComplete={ac} {...field(k)} />
              {errors[k] && <span className="text-xs text-red-600 mt-1 block">{errors[k]}</span>}
            </label>
          ))}
          <label className="block">
            <span className="text-sm font-medium text-navy">Note (facultatif)</span>
            <textarea rows={3} placeholder="Précisions pour la livraison…" {...field('note')} />
          </label>
          {apiError && <p className="flex gap-2 text-sm text-red-700 bg-red-50 p-3 rounded-xl"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {apiError}</p>}
          <button disabled={sending} className="w-full inline-flex justify-center items-center gap-2 bg-wa text-white font-semibold py-4 rounded-full text-[17px] hover:brightness-110 transition disabled:opacity-60">
            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <WhatsAppIcon className="w-6 h-6" />} Valider et envoyer sur WhatsApp
          </button>
          <p className="flex gap-2 text-xs text-slate-500"><Info className="w-4 h-4 shrink-0" /> L’envoi sur WhatsApp ne vaut pas paiement : GGBS Boutique vous confirmera la disponibilité, la livraison et le règlement.</p>
        </form>

        <aside className="bg-white rounded-2xl shadow-card p-5 lg:sticky lg:top-32 animate-fadeUp" style={{ animationDelay: '120ms' }}>
          <h2 className="font-bold text-navy text-lg mb-3">Votre commande</h2>
          <ul className="divide-y">
            {items.map(({ product: p, quantity }) => (
              <li key={p.id} className="py-3 flex gap-3 items-center">
                <img src={p.image_url} alt="" className="w-14 h-12 rounded-lg object-cover bg-brand-cream" />
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-navy line-clamp-1">{p.name}</p><p className="text-xs text-slate-500">{quantity} × {fcfa(p.current_price)}</p></div>
                <p className="text-sm font-bold">{fcfa(p.current_price * quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-3 pt-3 border-t flex justify-between font-extrabold text-lg text-navy"><span>Total</span><span className="text-brand-orange">{fcfa(total)}</span></div>
          <p className="text-xs text-slate-500 mt-1">Frais de livraison confirmés sur WhatsApp.</p>
        </aside>
      </div>
    </>
  )
}

export function OrderConfirmed() {
  const { state } = useLocation()
  const clear = useCart((s) => s.clear)
  useEffect(() => { if (state?.clearCart) clear() }, [state, clear])
  useEffect(() => {
    if (state?.url) { const t = setTimeout(() => window.open(state.url, '_blank', 'noopener'), 900); return () => clearTimeout(t) }
  }, [state])
  if (!state?.url) return <Navigate to="/" replace />
  const { order, url, offline } = state
  return (
    <>
      <Seo title="Commande envoyée" />
      <div className="max-w-xl mx-auto px-4 py-16 text-center animate-fadeUp">
        <CheckCircle2 className="w-20 h-20 mx-auto text-wa animate-bump" strokeWidth={1.5} />
        <h1 className="mt-4 text-3xl font-extrabold text-navy">{offline ? 'Récapitulatif prêt' : 'Commande enregistrée !'}</h1>
        {order && <p className="mt-2 text-slate-600">Référence : <b className="text-navy">{order.reference}</b> — Total : <b className="text-brand-orange">{fcfa(order.total)}</b></p>}
        {offline && <p className="mt-3 text-sm text-amber-800 bg-amber-50 rounded-xl p-3">Mode aperçu : la commande n’a pas pu être enregistrée sur le serveur. Le récapitulatif est tout de même transmis sur WhatsApp.</p>}
        <p className="mt-4 text-slate-600">WhatsApp va s’ouvrir avec le récapitulatif de votre commande. Envoyez le message pour que GGBS Boutique la confirme.</p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 bg-wa text-white font-semibold px-8 py-4 rounded-full animate-pulseRing hover:brightness-110">
          <WhatsAppIcon className="w-6 h-6" /> Ouvrir WhatsApp
        </a>
        <p className="mt-4 text-xs text-slate-500">L’ouverture de WhatsApp ne constitue pas une confirmation de paiement.</p>
        <Link to="/boutique" className="mt-6 block text-navy hover:text-brand-orange font-medium">Continuer mes achats</Link>
      </div>
    </>
  )
}
