import { Link } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { cartCount, cartTotal, useCart } from '../store/shop'
import { fcfa } from '../utils/format'
import { PageHeader, Seo } from '../components/ui'

export default function Cart() {
  const { items, setQty, remove, clear } = useCart()
  const total = cartTotal(items)

  if (!items.length) return (
    <>
      <Seo title="Panier" />
      <PageHeader title="Mon panier" />
      <div className="py-20 text-center px-4 animate-fadeUp">
        <ShoppingBag className="w-16 h-16 mx-auto text-brand-orange/60" strokeWidth={1.4} />
        <p className="mt-4 text-navy text-lg font-semibold">Votre panier est vide.</p>
        <Link to="/boutique" className="mt-6 inline-flex items-center gap-2 bg-brand-orange text-white font-semibold px-7 py-3 rounded-full hover:brightness-110">Découvrir la collection <ArrowRight className="w-5 h-5" /></Link>
      </div>
    </>
  )

  return (
    <>
      <Seo title="Panier" />
      <PageHeader title="Mon panier" subtitle={`${cartCount(items)} article(s)`} />
      <div className="max-w-[1100px] mx-auto px-4 sm:px-7 py-8 grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <ul className="space-y-3">
          {items.map(({ product: p, quantity }, k) => (
            <li key={p.id} className="flex gap-3 sm:gap-4 bg-white rounded-2xl shadow-card p-3 animate-fadeUp" style={{ animationDelay: `${k * 60}ms` }}>
              <Link to={`/produit/${p.slug}`} className="shrink-0"><img src={p.image_url} alt={p.name} className="w-24 h-20 sm:w-32 sm:h-24 rounded-xl object-cover bg-brand-cream" /></Link>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/produit/${p.slug}`} className="font-semibold text-navy hover:text-brand-orange line-clamp-1">{p.name}</Link>
                    <p className="text-xs text-slate-500">{p.subtitle}</p>
                  </div>
                  <button onClick={() => remove(p.id)} className="p-1.5 text-slate-400 hover:text-red-600 transition" aria-label={`Supprimer ${p.name}`}><Trash2 className="w-5 h-5" /></button>
                </div>
                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                  <div className="flex items-center border border-slate-200 rounded-full">
                    <button onClick={() => setQty(p.id, quantity - 1)} disabled={quantity <= 1} className="p-2 text-navy disabled:opacity-30" aria-label="Diminuer"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="w-7 text-center text-sm font-semibold">{quantity}</span>
                    <button onClick={() => setQty(p.id, quantity + 1)} disabled={quantity >= (p.stock ?? 50)} className="p-2 text-navy disabled:opacity-30" aria-label="Augmenter"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{fcfa(p.current_price)} / unité</p>
                    <p className="font-extrabold text-brand-orange">{fcfa(p.current_price * quantity)}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
          <li><button onClick={clear} className="text-sm text-slate-500 hover:text-red-600 underline">Vider le panier</button></li>
        </ul>
        <aside className="bg-white rounded-2xl shadow-card p-5 lg:sticky lg:top-32">
          <h2 className="font-bold text-navy text-lg">Récapitulatif</h2>
          <div className="mt-4 flex justify-between text-sm"><span>Sous-total</span><span>{fcfa(total)}</span></div>
          <div className="mt-2 flex justify-between text-sm text-slate-500"><span>Livraison</span><span>À confirmer sur WhatsApp</span></div>
          <div className="mt-4 pt-4 border-t flex justify-between font-extrabold text-navy text-lg"><span>Total</span><span className="text-brand-orange">{fcfa(total)}</span></div>
          <Link to="/commande" className="mt-5 w-full inline-flex justify-center items-center gap-2 bg-brand-orange text-white font-semibold py-3.5 rounded-full hover:brightness-110 transition">Passer la commande <ArrowRight className="w-5 h-5" /></Link>
          <Link to="/boutique" className="mt-3 block text-center text-sm text-navy hover:text-brand-orange">Continuer mes achats</Link>
        </aside>
      </div>
    </>
  )
}
