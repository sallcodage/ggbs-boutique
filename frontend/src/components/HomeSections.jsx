import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CreditCard, Headset, Lock, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import hero from '../assets/products/hero.jpg'
import univHuiles from '../assets/products/univers-huiles.jpg'
import univSacs from '../assets/products/univers-sacs.jpg'
import gift from '../assets/gift.png'
import { WHATSAPP_DISPLAY } from '../config'
import { fcfa, waLink } from '../utils/format'
import { Reveal } from './ui'
import { WhatsAppIcon } from './icons'

/* ---------------- Bannière principale (carrousel) ---------------- */
const SLIDES = [
  { src: hero, alt: 'Huiles parfumées Love, Kayali litchi, Oud and roses et sac en toile Fille Rose', pos: 'center' },
  { src: univHuiles, alt: 'Collection des huiles parfumées GGBS en flacons compte-gouttes', pos: '70% center' },
  { src: univSacs, alt: 'Collection de sacs en toile illustrés GGBS', pos: '60% center' },
]

export function Hero() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 5500)
    return () => clearInterval(t)
  }, [paused])

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#efe2d6] via-[#f8efe7] to-[#f4e7dc]"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carrousel" aria-label="Bannière GGBS Boutique">
      {/* feuillage flou décoratif */}
      <div className="absolute -left-16 top-10 w-56 h-56 rounded-full bg-[#7a9a4a]/20 blur-3xl" aria-hidden />
      <div className="absolute left-1/3 -bottom-20 w-72 h-72 rounded-full bg-white/50 blur-3xl" aria-hidden />

      <div className="relative max-w-[1280px] mx-auto md:h-[330px] lg:h-[380px] xl:h-[420px] flex flex-col md:block">
        {/* Images */}
        <div className="relative md:absolute md:right-0 md:top-0 md:bottom-0 md:w-[57%] h-[230px] xs:h-[260px] sm:h-[320px] md:h-auto order-2
          [mask-image:linear-gradient(to_bottom,transparent,#000_22%)] md:[mask-image:linear-gradient(to_right,transparent,#000_20%)]">
          {SLIDES.map((s, k) => (
            <img key={k} src={s.src} alt={s.alt} loading={k === 0 ? 'eager' : 'lazy'} fetchpriority={k === 0 ? 'high' : 'auto'}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ease-out ${k === i ? 'opacity-100 animate-kenburns' : 'opacity-0'}`}
              style={{ objectPosition: s.pos }} aria-hidden={k !== i} />
          ))}
        </div>

        {/* Texte */}
        <div className="relative z-10 order-1 px-5 sm:px-16 pt-7 pb-2 md:pt-7 lg:pt-10 xl:pt-14 md:max-w-[50%]">
          <h1 className="font-extrabold italic leading-[0.95] tracking-tight text-[42px] xs:text-[48px] sm:text-[54px] lg:text-[60px] xl:text-[68px] whitespace-nowrap animate-fadeUp">
            <span className="text-navy">GGBS</span> <span className="text-brand-orange font-bold">Boutique</span>
          </h1>
          <p className="mt-2 text-navy font-semibold text-[24px] sm:text-[28px] lg:text-[32px] xl:text-[36px] leading-tight whitespace-nowrap animate-fadeUp" style={{ animationDelay: '120ms' }}>
            Huiles Parfumées &amp; Sacs
          </p>
          <p className="mt-1 text-navy/90 italic font-medium text-[18px] sm:text-[21px] lg:text-[24px] whitespace-nowrap animate-fadeUp" style={{ animationDelay: '220ms' }}>
            Parfum d’exception, Style unique
          </p>
          <Link to="/boutique"
            className="group relative overflow-hidden mt-5 sm:mt-7 inline-flex items-center gap-3 bg-brand-orange text-white font-medium text-[18px] sm:text-[20px] pl-8 pr-6 sm:pl-10 sm:pr-8 py-2.5 sm:py-3 rounded-full ring-[3px] ring-white shadow-[0_10px_24px_-8px_rgba(255,121,0,.7)] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-8px_rgba(255,121,0,.8)] transition animate-fadeUp"
            style={{ animationDelay: '320ms' }}>
            <span className="absolute inset-y-0 left-0 w-1/3 bg-white/25 animate-shine" aria-hidden />
            Découvrir la collection
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition" strokeWidth={2} />
          </Link>
        </div>

        {/* Points du carrousel */}
        <div className="absolute z-10 bottom-3 md:bottom-9 left-1/2 md:left-[47%] -translate-x-1/2 flex gap-2.5">
          {SLIDES.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Diapositive ${k + 1}`} aria-current={k === i}
              className={`h-[15px] rounded-full transition-all duration-500 shadow ${k === i ? 'w-[15px] bg-brand-orange scale-110' : 'w-[15px] bg-white hover:bg-white/80'}`} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Avantages ---------------- */
const SecurePay = (p) => (
  <span className="relative inline-block">
    <CreditCard {...p} />
    <Lock className="absolute -right-1 -bottom-1 w-4 h-4 text-brand-orange bg-white rounded" strokeWidth={2.4} />
  </span>
)
const ADVANTAGES = [
  { icon: Truck, label: 'Livraison rapide', hint: 'Partout au Sénégal' },
  { icon: ShieldCheck, label: 'Qualité garantie', hint: 'Produits sélectionnés' },
  { icon: Headset, label: 'Service client', hint: 'Réponse rapide sur WhatsApp' },
  { icon: SecurePay, label: 'Paiement sécurisé', hint: 'Modalités confirmées avec vous' },
]

export function Advantages() {
  return (
    <div className="relative z-10 px-4 sm:px-7 -mt-3 md:-mt-6">
      <Reveal className="max-w-[1230px] mx-auto bg-white rounded-[26px] md:rounded-full shadow-pill grid grid-cols-2 md:grid-cols-4 py-2 md:py-3.5">
        {ADVANTAGES.map(({ icon: Icon, label, hint }, k) => (
          <div key={label} title={hint}
            className={`group flex items-center justify-center gap-3 px-3 py-3 md:py-1.5 ${k > 0 ? 'md:border-l border-slate-200' : ''} ${k % 2 ? 'border-l border-slate-200 md:border-l' : ''} ${k > 1 ? 'border-t md:border-t-0 border-slate-100' : ''}`}>
            <Icon className="w-8 h-8 sm:w-9 sm:h-9 text-brand-orange shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition" strokeWidth={1.7} />
            <span className="text-navy font-semibold text-[14px] sm:text-[16px] leading-tight">{label}</span>
          </div>
        ))}
      </Reveal>
    </div>
  )
}

/* ---------------- Nos Univers ---------------- */
const UNIVERS = [
  { title: 'Huiles Parfumées', slug: 'huiles-parfumees', img: univHuiles, desc: 'Nos huiles parfumées en petits flacons compte-gouttes : Love, Kayali litchi, Oud and roses, Madawi gold, Nuit du trésor…', alt: 'Cinq flacons d’huiles parfumées GGBS' },
  { title: 'Sacs Créatifs', slug: 'sacs', img: univSacs, desc: 'Des sacs en toile illustrés, pochettes et accessoires assortis, pour un style unique.', alt: 'Trois sacs en toile illustrés GGBS' },
]

export function Univers() {
  return (
    <div className="grid md:grid-cols-2 gap-4 sm:gap-4">
      {UNIVERS.map((u, k) => (
        <Reveal key={u.slug} delay={k * 120}>
          <Link to={`/boutique?categorie=${u.slug}`} aria-label={`Voir la collection ${u.title}`}
            className="group block relative rounded-[28px] overflow-hidden shadow-card aspect-[464/240] bg-brand-cream">
            <img src={u.img} alt={u.alt} loading="lazy" className="w-full h-full object-cover transition duration-700 group-hover:scale-[1.06]" />
            {/* description au survol */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/30 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition duration-500 flex items-end">
              <p className="text-white text-sm sm:text-[15px] px-6 pb-20 translate-y-3 group-hover:translate-y-0 transition duration-500">{u.desc}</p>
            </div>
            <span className="absolute left-1/2 -translate-x-1/2 bottom-3 sm:bottom-5 inline-flex items-center gap-4 sm:gap-6 bg-navy text-white font-semibold text-[18px] sm:text-[22px] pl-7 sm:pl-9 pr-1.5 py-1.5 rounded-full shadow-lg whitespace-nowrap">
              {u.title}
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand-orange ring-2 ring-white/80 grid place-items-center group-hover:translate-x-1 transition">
                <ArrowRight className="w-5 h-5" strokeWidth={2.4} />
              </span>
            </span>
            <span className="sr-only">Voir la collection</span>
          </Link>
          <p className="md:hidden mt-2 px-2 text-[13px] text-slate-600">{u.desc}</p>
        </Reveal>
      ))}
    </div>
  )
}

/* ---------------- Promotion de décembre ---------------- */
const Star = ({ className, delay }) => (
  <Sparkles className={`absolute text-brand-gold animate-twinkle ${className}`} style={{ animationDelay: delay }} aria-hidden />
)

export function PromoBanner({ promo }) {
  if (!promo) return null
  const s = new Date(promo.start_date + 'T00:00:00')
  const e = new Date(promo.end_date + 'T00:00:00')
  const month = e.toLocaleDateString('fr-FR', { month: 'long' })
  const dd = (d) => String(d.getDate()).padStart(2, '0')
  const sameMonth = s.getMonth() === e.getMonth()
  const range = sameMonth ? `Du ${dd(s)} au ${dd(e)}` : `Du ${dd(s)}/${s.getMonth() + 1} au ${dd(e)}`
  const [p1, ...rest] = promo.title.replace(/promotion/i, 'Promotion').split(/\s(?=\S+$)/)
  return (
    <Reveal>
      <section aria-label={promo.title}
        className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-navy via-[#14307a] to-navy-700 text-white px-5 sm:px-6 py-5 lg:py-3 flex flex-col lg:flex-row items-center gap-4 lg:gap-4 xl:gap-6 shadow-pill">
        <div className="absolute -left-10 top-0 w-72 h-full bg-brand-gold/10 blur-2xl" aria-hidden />
        <Star className="w-4 h-4 left-[30%] top-3" delay="0s" />
        <Star className="w-3 h-3 left-[42%] bottom-4" delay=".8s" />
        <Star className="w-4 h-4 right-6 top-3" delay="1.4s" />

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <img src={gift} alt="" className="w-[105px] sm:w-[120px] lg:w-[100px] xl:w-[150px] h-auto rounded-xl animate-wiggle origin-bottom" loading="lazy" />
          <h2 className="font-script leading-[0.9] -rotate-[4deg] shrink-0">
            <span className="block text-[26px] sm:text-[28px] lg:text-[24px] xl:text-[32px] text-white pl-6 whitespace-nowrap">{p1}</span>
            <span className="block text-[46px] sm:text-[50px] lg:text-[44px] xl:text-[58px] text-brand-gold drop-shadow-[0_2px_0_rgba(0,0,0,.25)] capitalize">{rest.join(' ') || month}</span>
          </h2>
        </div>

        <div className="bg-white text-navy rounded-2xl pl-3 pr-5 py-2 flex items-center gap-3 shadow-lg shrink-0">
          <CalendarDays className="w-10 h-10 text-[#E8352B]" strokeWidth={1.8} />
          <div className="leading-tight">
            <p className="text-[15px] font-medium">{range}</p>
            <p className="text-[22px] font-bold capitalize">{month}</p>
          </div>
        </div>

        <div className="flex lg:ml-auto divide-x divide-white/40">
          {promo.lines.map((l) => (
            <div key={l.id} className="px-4 sm:px-5 lg:px-3 xl:px-5 text-center">
              <p className="font-semibold text-[15px] sm:text-[17px] mb-1">{l.category_name}</p>
              <p className="inline-block bg-gradient-to-b from-[#ff5a1f] to-[#e8352b] rounded-full px-4 py-1 text-[22px] sm:text-[27px] lg:text-[23px] xl:text-[27px] font-extrabold ring-2 ring-white/70 shadow-md whitespace-nowrap">
                {fcfa(l.new_price).replace(/\s?FCFA/, '')} <span className="text-[16px] sm:text-[19px]">FCFA</span>
              </p>
              <p className="mt-1 text-[13px] sm:text-[14px] text-white/90">au lieu de <s className="decoration-[#ff5a1f] decoration-2">{fcfa(l.old_price)}</s></p>
            </div>
          ))}
        </div>
      </section>
    </Reveal>
  )
}

/* ---------------- Bandeau commande WhatsApp (maquette) ---------------- */
export function OrderStrip() {
  return (
    <Reveal className="max-w-[820px] mx-auto">
      <div className="bg-white rounded-[28px] sm:rounded-full shadow-pill flex flex-col sm:flex-row items-center justify-between gap-3 pl-4 pr-2 sm:pl-9 py-2.5 sm:py-2">
        <p className="flex items-center gap-3 text-navy font-semibold text-[16px] sm:text-[19px] text-center">
          <Headset className="w-9 h-9 text-brand-orange shrink-0" strokeWidth={1.8} />
          Passez vite commande dès maintenant !
        </p>
        <a href={waLink('Bonjour GGBS Boutique 👋 Je souhaite passer commande.')} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 bg-wa text-white font-bold text-[19px] sm:text-[22px] px-6 sm:px-7 py-2 rounded-full ring-2 ring-white shadow-[0_8px_20px_-8px_rgba(37,162,68,.8)] animate-pulseRing hover:brightness-110 transition">
          <WhatsAppIcon className="w-7 h-7" /> {WHATSAPP_DISPLAY}
        </a>
      </div>
    </Reveal>
  )
}

/* ---------------- Besoin d'un conseil ---------------- */
export function AdviceSection() {
  return (
    <Reveal>
      <section className="relative overflow-hidden rounded-[30px] bg-brand-cream border border-[#f3e3d3] px-6 sm:px-12 py-10 sm:py-12 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
        <div>
          <p className="text-brand-orange font-semibold uppercase tracking-wider text-sm">Conseil personnalisé</p>
          <h2 className="mt-2 text-[26px] sm:text-[34px] font-extrabold text-navy leading-tight">Besoin d’un conseil ?</h2>
          <p className="mt-3 text-[17px] sm:text-[19px] text-brand-ink/80 max-w-lg">Trouvons ensemble l’huile ou le sac qui vous ressemble.</p>
          <a href={waLink('Bonjour GGBS Boutique 👋 J’aimerais un conseil pour choisir une huile parfumée ou un sac.')}
            target="_blank" rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-3 bg-wa text-white font-semibold text-[17px] px-7 py-3.5 rounded-full shadow-[0_10px_24px_-10px_rgba(37,162,68,.9)] hover:-translate-y-0.5 hover:brightness-110 transition">
            <WhatsAppIcon className="w-6 h-6" /> Commander sur WhatsApp
          </a>
        </div>
        <div className="relative h-48 sm:h-56">
          <img src={univHuiles} alt="" loading="lazy" className="absolute left-0 top-2 w-[62%] rounded-2xl shadow-card -rotate-6 animate-float object-cover aspect-[464/240]" />
          <img src={univSacs} alt="" loading="lazy" className="absolute right-0 bottom-2 w-[62%] rounded-2xl shadow-card rotate-6 animate-float object-cover aspect-[464/240]" style={{ animationDelay: '1.5s' }} />
        </div>
      </section>
    </Reveal>
  )
}
