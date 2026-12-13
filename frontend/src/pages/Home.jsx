import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { shopApi } from '../services/api'
import ProductCard from '../components/ProductCard'
import { AdviceSection, Advantages, Hero, OrderStrip, PromoBanner, Univers } from '../components/HomeSections'
import { Reveal, SectionTitle, Seo, SkeletonCard } from '../components/ui'

function Grid({ items, loading, count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {loading
        ? Array.from({ length: count }).map((_, k) => <SkeletonCard key={k} />)
        : items.map((p, k) => (
          <Reveal key={p.id} delay={(k % 4) * 90}><ProductCard product={p} /></Reveal>
        ))}
    </div>
  )
}

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [promo, setPromo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      shopApi.products({ featured: true }),
      shopApi.products({ ordering: '-created_at' }),
      shopApi.promotion(),
    ])
      .then(([f, l, pr]) => {
        // ordre de la maquette : huiles puis sacs
        setFeatured([...f].sort((a, b) => a.category - b.category || a.id - b.id).slice(0, 8))
        setLatest(l.slice(0, 4))
        setPromo(pr)
      })
      .catch(() => setError('Impossible de charger les produits pour le moment.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Seo description="GGBS Boutique : huiles parfumées et sacs en toile illustrés. Livraison rapide partout au Sénégal, commande sur WhatsApp." />
      <Hero />
      <Advantages />

      <div className="max-w-[1230px] mx-auto px-4 sm:px-7">
        <section className="pt-7 sm:pt-8" aria-labelledby="univers">
          <SectionTitle><span id="univers">Nos Univers</span></SectionTitle>
          <Univers />
        </section>

        <section className="pt-7 sm:pt-8" aria-labelledby="phares">
          <SectionTitle><span id="phares">Nos Produits Phares</span></SectionTitle>
          {error ? <p className="text-center text-red-600 py-8">{error}</p> : <Grid items={featured} loading={loading} />}
        </section>

        <div className="pt-5 sm:pt-6"><PromoBanner promo={promo} /></div>
        <div className="pt-4"><OrderStrip /></div>

        <section className="pt-12" aria-labelledby="nouveautes">
          <SectionTitle><span id="nouveautes">Nouveautés</span></SectionTitle>
          {!error && <Grid items={latest} loading={loading} count={4} />}
          <div className="text-center mt-6">
            <Link to="/boutique?tri=nouveautes" className="inline-flex items-center gap-2 text-navy font-semibold hover:text-brand-orange group">
              Voir toutes les nouveautés <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
            </Link>
          </div>
        </section>

        <div className="pt-12"><AdviceSection /></div>
      </div>
    </>
  )
}
