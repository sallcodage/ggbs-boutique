import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart } from 'lucide-react'
import { useCart, useFavorites, useToast } from '../store/shop'
import { fcfa } from '../utils/format'

export default function ProductCard({ product: p }) {
  const add = useCart((s) => s.add)
  const toggle = useFavorites((s) => s.toggle)
  const fav = useFavorites((s) => s.items.some((x) => x.id === p.id))
  const toast = useToast((s) => s.show)
  const [pop, setPop] = useState(0)
  const out = p.stock <= 0
  const promo = p.on_promotion && p.promo_price
  const pct = promo ? Math.round((1 - p.current_price / p.price) * 100) : 0

  const onAdd = (e) => {
    e.preventDefault()
    if (out) return
    add(p, 1)
    setPop((n) => n + 1)
    toast(`« ${p.name} » ajouté au panier`)
  }
  const onFav = (e) => {
    e.preventDefault()
    toggle(p)
    toast(fav ? 'Retiré des favoris' : 'Ajouté aux favoris')
  }

  return (
    <article className="group relative rounded-[18px] bg-white shadow-card overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_34px_-14px_rgba(16,36,95,.35)]">
      <Link to={`/produit/${p.slug}`} className="block" aria-label={`Voir ${p.name}`}>
        <div className="relative aspect-[232/146] bg-brand-cream overflow-hidden">
          <img src={p.image_url} alt={`${p.name} — ${p.subtitle || p.category_name}`} loading="lazy" decoding="async"
            className="w-full h-full object-cover transition duration-700 group-hover:scale-[1.07]" />
          {promo && !out && (
            <span className="absolute top-2 left-2 bg-brand-orange text-white text-[10px] font-bold px-2 py-[3px] rounded-full shadow leading-none" title="Promotion">
              Promo −{pct}%
            </span>
          )}
          {out && (
            <span className="absolute inset-0 bg-white/60 grid place-items-center">
              <span className="bg-navy text-white text-xs font-semibold px-3 py-1 rounded-full">Rupture de stock</span>
            </span>
          )}
        </div>
        <div className="px-3 sm:px-[18px] pt-2 pb-3">
          <h3 className="text-navy font-semibold text-[15px] sm:text-[17px] leading-snug line-clamp-2 sm:line-clamp-1" title={p.name}>{p.name}</h3>
          <p className="text-[12px] sm:text-[13px] text-slate-600 line-clamp-1">{p.subtitle || p.category_name}</p>
          {promo && <p className="text-[12px] sm:text-[13px] text-brand-ink/80 line-through decoration-1 mt-0.5">{fcfa(p.price)}</p>}
          <p className="text-brand-orange font-extrabold text-[16px] sm:text-[19px] leading-tight">{fcfa(p.current_price)}</p>
        </div>
      </Link>

      <button onClick={onFav} aria-pressed={fav} aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`}
        className="absolute top-2 right-2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white shadow grid place-items-center text-navy hover:scale-110 transition">
        <Heart key={fav ? 'on' : 'off'} className={`w-[18px] h-[18px] ${fav ? 'fill-brand-orange text-brand-orange animate-bump' : ''}`} strokeWidth={2} />
      </button>
      <button onClick={onAdd} disabled={out} aria-label={`Ajouter ${p.name} au panier`}
        className="absolute bottom-3 right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-brand-orange text-white grid place-items-center shadow-[0_6px_14px_-6px_rgba(255,121,0,.9)] hover:brightness-110 active:scale-90 transition disabled:bg-slate-300 disabled:shadow-none">
        <ShoppingCart key={pop} className={`w-5 h-5 ${pop ? 'animate-bump' : ''}`} strokeWidth={2.2} />
      </button>
    </article>
  )
}

export function ProductGrid({ products }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {products.map((p, k) => (
        <div key={p.id} className="animate-fadeUp" style={{ animationDelay: `${(k % 8) * 70}ms` }}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  )
}
