import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { shopApi } from '../services/api'
import { ProductGrid } from '../components/ProductCard'
import { PageHeader, Seo, SkeletonCard } from '../components/ui'

const SORTS = [
  { v: '', label: 'Pertinence' },
  { v: 'prix-asc', label: 'Prix croissant', api: 'price' },
  { v: 'prix-desc', label: 'Prix décroissant', api: '-price' },
  { v: 'nouveautes', label: 'Nouveautés', api: '-created_at' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = params.get('categorie') || ''
  const q = params.get('q') || ''
  const tri = params.get('tri') || ''
  const [cats, setCats] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [term, setTerm] = useState(q)

  useEffect(() => { shopApi.categories().then(setCats).catch(() => {}) }, [])
  useEffect(() => { setTerm(q) }, [q])
  useEffect(() => {
    setLoading(true); setError('')
    const ordering = SORTS.find((s) => s.v === tri)?.api
    shopApi.products({ category, search: q, ordering })
      .then(setProducts)
      .catch(() => setError('Impossible de charger le catalogue.'))
      .finally(() => setLoading(false))
  }, [category, q, tri])

  const set = (k, v) => {
    const next = new URLSearchParams(params)
    v ? next.set(k, v) : next.delete(k)
    setParams(next)
  }
  const current = cats.find((c) => c.slug === category)
  const title = tri === 'nouveautes' && !category ? 'Nouveautés' : current?.name || 'Toute la collection'

  return (
    <>
      <Seo title={title} description={current?.description || 'Catalogue GGBS Boutique : huiles parfumées et sacs créatifs.'} />
      <PageHeader title={title} subtitle={current?.description || 'Huiles parfumées & sacs créatifs, livrés partout au Sénégal.'} />
      <div className="max-w-[1230px] mx-auto px-4 sm:px-7 py-8">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between mb-6">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="tablist" aria-label="Catégories">
            {[{ slug: '', name: 'Tout' }, ...cats].map((c) => (
              <button key={c.slug} role="tab" aria-selected={category === c.slug} onClick={() => set('categorie', c.slug)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-[14px] font-semibold border transition ${category === c.slug ? 'bg-navy text-white border-navy' : 'bg-white text-navy border-slate-200 hover:border-brand-orange hover:text-brand-orange'}`}>
                {c.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <form className="flex-1 lg:w-72 relative" role="search" onSubmit={(e) => { e.preventDefault(); set('q', term.trim()) }}>
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher un produit"
                className="w-full pl-10 pr-3 py-2.5 rounded-full border border-slate-200 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 outline-none text-[14px]" />
            </form>
            <label className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
              <select value={tri} onChange={(e) => set('tri', e.target.value)} aria-label="Trier"
                className="appearance-none pl-9 pr-4 py-2.5 rounded-full border border-slate-200 bg-white text-[14px] text-navy font-medium focus:border-brand-orange outline-none">
                {SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
              </select>
            </label>
          </div>
        </div>
        {q && <p className="mb-4 text-slate-600 text-sm">Résultats pour « <b className="text-navy">{q}</b> » — {products.length} produit(s) <button onClick={() => set('q', '')} className="ml-2 text-brand-orange underline">Effacer</button></p>}

        {error ? <p className="text-center text-red-600 py-10">{error}</p>
          : loading ? <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">{Array.from({ length: 8 }).map((_, k) => <SkeletonCard key={k} />)}</div>
            : products.length ? <ProductGrid products={products} />
              : <p className="text-center text-slate-500 py-16">Aucun produit ne correspond à votre recherche.</p>}
      </div>
    </>
  )
}
