import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronRight, Heart, Minus, PackageCheck, Plus, ShoppingCart, Truck } from 'lucide-react'
import { shopApi } from '../services/api'
import { useCart, useFavorites, useToast } from '../store/shop'
import { fcfa } from '../utils/format'
import ProductCard from '../components/ProductCard'
import { SectionTitle, Seo, Spinner } from '../components/ui'
import { WhatsAppIcon } from '../components/icons'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [p, setP] = useState(null)
  const [related, setRelated] = useState([])
  const [state, setState] = useState('loading')
  const [qty, setQty] = useState(1)
  const add = useCart((s) => s.add)
  const toggle = useFavorites((s) => s.toggle)
  const fav = useFavorites((s) => s.items.some((x) => x.id === p?.id))
  const toast = useToast((s) => s.show)

  useEffect(() => {
    setState('loading'); setQty(1)
    shopApi.product(slug)
      .then((d) => {
        setP(d); setState('ok')
        shopApi.products({ category: d.category_slug }).then((l) => setRelated(l.filter((x) => x.id !== d.id).slice(0, 4)))
      })
      .catch((e) => setState(e.response?.status === 404 ? 'notfound' : 'error'))
  }, [slug])

  if (state === 'loading') return <div className="py-32 grid place-items-center"><Spinner /></div>
  if (state !== 'ok') return (
    <div className="py-24 text-center px-4">
      <p className="text-navy text-xl font-semibold">{state === 'notfound' ? 'Produit introuvable.' : 'Erreur de chargement.'}</p>
      <Link to="/boutique" className="mt-4 inline-block text-brand-orange underline">Retour à la boutique</Link>
    </div>
  )

  const out = p.stock <= 0
  const promo = p.on_promotion && p.promo_price
  const buyNow = () => navigate('/commande', { state: { buyNow: [{ product: p, quantity: qty }] } })

  return (
    <>
      <Seo title={p.name} description={`${p.name} — ${p.subtitle}. ${fcfa(p.current_price)}. Livraison partout au Sénégal.`} />
      <div className="max-w-[1230px] mx-auto px-4 sm:px-7 py-6">
        <nav className="flex items-center gap-1 text-[13px] text-slate-500 mb-5" aria-label="Fil d’Ariane">
          <Link to="/" className="hover:text-brand-orange">Accueil</Link><ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/boutique?categorie=${p.category_slug}`} className="hover:text-brand-orange">{p.category_name}</Link><ChevronRight className="w-3.5 h-3.5" />
          <span className="text-navy font-medium line-clamp-1">{p.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div className="relative rounded-[28px] bg-brand-cream overflow-hidden shadow-card animate-fadeUp group">
            <img src={p.image_url} alt={`${p.name} — photo du produit`} className="w-full aspect-[4/3] object-contain group-hover:scale-105 transition duration-700" />
            {promo && <span className="absolute top-4 left-4 bg-brand-orange text-white text-xs font-bold uppercase px-3 py-1 rounded-full">Promotion</span>}
          </div>

          <div className="animate-fadeUp" style={{ animationDelay: '120ms' }}>
            <p className="text-brand-orange font-semibold text-sm uppercase tracking-wider">{p.category_name}</p>
            <h1 className="mt-1 text-[30px] sm:text-[38px] font-extrabold text-navy leading-tight">{p.name}</h1>
            <p className="text-slate-600">{p.subtitle}</p>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-[32px] font-extrabold text-brand-orange leading-none">{fcfa(p.current_price)}</span>
              {promo && <s className="text-slate-500 text-lg">{fcfa(p.price)}</s>}
            </div>
            <p className={`mt-3 inline-flex items-center gap-2 text-sm font-medium ${out ? 'text-red-600' : 'text-emerald-700'}`}>
              <PackageCheck className="w-4 h-4" /> {out ? 'Rupture de stock' : p.stock <= 3 ? `Plus que ${p.stock} en stock` : 'En stock'}
            </p>
            {p.description && <p className="mt-5 text-brand-ink/80 leading-relaxed">{p.description}</p>}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-slate-200 rounded-full" aria-label="Quantité">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 text-navy disabled:opacity-40" disabled={qty <= 1} aria-label="Diminuer"><Minus className="w-4 h-4" /></button>
                <span className="w-8 text-center font-semibold text-navy" aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} className="p-3 text-navy disabled:opacity-40" disabled={qty >= p.stock} aria-label="Augmenter"><Plus className="w-4 h-4" /></button>
              </div>
              <button onClick={() => { add(p, qty); toast(`${qty} × « ${p.name} » ajouté au panier`) }} disabled={out}
                className="flex-1 min-w-[200px] inline-flex justify-center items-center gap-2 bg-brand-orange text-white font-semibold px-6 py-3.5 rounded-full shadow-[0_10px_22px_-10px_rgba(255,121,0,.9)] hover:brightness-110 active:scale-[.98] transition disabled:bg-slate-300 disabled:shadow-none">
                <ShoppingCart className="w-5 h-5" /> Ajouter au panier
              </button>
              <button onClick={() => { toggle(p); toast(fav ? 'Retiré des favoris' : 'Ajouté aux favoris') }} aria-pressed={fav}
                className="p-3.5 rounded-full border border-slate-200 hover:border-brand-orange transition" aria-label="Favoris">
                <Heart className={`w-5 h-5 ${fav ? 'fill-brand-orange text-brand-orange' : 'text-navy'}`} />
              </button>
            </div>
            <button onClick={buyNow} disabled={out}
              className="mt-3 w-full inline-flex justify-center items-center gap-2 bg-wa text-white font-semibold px-6 py-3.5 rounded-full hover:brightness-110 transition disabled:opacity-50">
              <WhatsAppIcon className="w-5 h-5" /> Commander sur WhatsApp — {fcfa(p.current_price * qty)}
            </button>
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-600"><Truck className="w-4 h-4 text-brand-orange" /> Livraison rapide partout au Sénégal — modalités confirmées sur WhatsApp.</p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <SectionTitle>Vous aimerez aussi</SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div>
          </section>
        )}
      </div>
    </>
  )
}
