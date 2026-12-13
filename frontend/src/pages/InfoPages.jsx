import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MapPin, Phone, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import univHuiles from '../assets/products/univers-huiles.jpg'
import univSacs from '../assets/products/univers-sacs.jpg'
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../config'
import { useFavorites } from '../store/shop'
import { waLink } from '../utils/format'
import ProductCard from '../components/ProductCard'
import { PageHeader, Reveal, Seo } from '../components/ui'
import { WhatsAppIcon } from '../components/icons'

export function Favorites() {
  const items = useFavorites((s) => s.items)
  return (
    <>
      <Seo title="Mes favoris" />
      <PageHeader title="Mes favoris" subtitle="Conservés sur cet appareil." />
      <div className="max-w-[1230px] mx-auto px-4 sm:px-7 py-8">
        {items.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {items.map((p) => <ProductCard key={p.id} product={{ ...p, on_promotion: p.current_price < p.price, promo_price: p.current_price < p.price ? p.current_price : null, stock: p.stock ?? 1 }} />)}
          </div>
        ) : (
          <div className="text-center py-16">
            <Heart className="w-14 h-14 mx-auto text-brand-orange/60" strokeWidth={1.4} />
            <p className="mt-3 text-navy font-semibold">Aucun favori pour l’instant.</p>
            <Link to="/boutique" className="mt-5 inline-block bg-brand-orange text-white font-semibold px-6 py-3 rounded-full">Parcourir la boutique</Link>
          </div>
        )}
      </div>
    </>
  )
}

export function Account() {
  const favCount = useFavorites((s) => s.items.length)
  const cards = [
    { to: '/favoris', icon: Heart, title: 'Mes favoris', text: `${favCount} produit(s) enregistré(s)` },
    { href: waLink('Bonjour GGBS Boutique 👋 Je souhaite suivre ma commande.'), icon: WhatsAppIcon, title: 'Suivre une commande', text: 'Envoyez votre référence sur WhatsApp' },
  ]
  return (
    <>
      <Seo title="Mon compte" />
      <PageHeader title="Mon compte" subtitle="Commandez sans inscription : tout se confirme sur WhatsApp." />
      <div className="max-w-4xl mx-auto px-4 py-10 grid sm:grid-cols-2 gap-4">
        {cards.map(({ to, href, icon: Icon, title, text }, k) => {
          const inner = (
            <Reveal delay={k * 100} className="h-full bg-white rounded-2xl shadow-card p-6 hover:-translate-y-1 transition">
              <Icon className="w-9 h-9 text-brand-orange" />
              <p className="mt-3 font-bold text-navy">{title}</p>
              <p className="text-sm text-slate-500">{text}</p>
            </Reveal>
          )
          return to ? <Link key={title} to={to}>{inner}</Link> : <a key={title} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
        })}
      </div>
    </>
  )
}

export function About() {
  const values = [
    { icon: Sparkles, title: 'Élégance', text: 'Des huiles parfumées et des sacs choisis pour leur style.' },
    { icon: ShieldCheck, title: 'Qualité', text: 'Des produits soigneusement sélectionnés.' },
    { icon: Truck, title: 'Proximité', text: 'Livraison rapide partout au Sénégal et service client réactif.' },
  ]
  return (
    <>
      <Seo title="À propos" description="GGBS Boutique, une boutique de GGBS — Guiss Guiss Bou Sori : huiles parfumées et sacs créatifs au Sénégal." />
      <PageHeader title="À propos" subtitle="Une boutique de GGBS — Guiss Guiss Bou Sori." />
      <div className="max-w-[1100px] mx-auto px-4 sm:px-7 py-10 grid md:grid-cols-2 gap-10 items-center">
        <Reveal>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">Parfum d’exception, Style unique</h2>
          <p className="mt-4 text-brand-ink/80 leading-relaxed">GGBS Boutique est la boutique en ligne de <b>GGBS — Guiss Guiss Bou Sori</b>. Nous proposons des huiles parfumées en petits flacons, des sacs pour femmes, des sacs en toile illustrés ainsi que des pochettes et accessoires assortis.</p>
          <p className="mt-3 text-brand-ink/80 leading-relaxed">Notre ambition : rendre l’élégance accessible, avec des produits de qualité et une commande simple, directement sur WhatsApp.</p>
        </Reveal>
        <Reveal delay={150} className="relative h-64">
          <img src={univHuiles} alt="Huiles parfumées GGBS" className="absolute left-0 top-0 w-[70%] rounded-2xl shadow-card animate-float" />
          <img src={univSacs} alt="Sacs en toile GGBS" className="absolute right-0 bottom-0 w-[70%] rounded-2xl shadow-card animate-float" style={{ animationDelay: '1.5s' }} />
        </Reveal>
      </div>
      <div className="max-w-[1100px] mx-auto px-4 sm:px-7 grid sm:grid-cols-3 gap-4">
        {values.map(({ icon: Icon, title, text }, k) => (
          <Reveal key={title} delay={k * 100} className="bg-brand-cream rounded-2xl p-6">
            <Icon className="w-8 h-8 text-brand-orange" /><p className="mt-3 font-bold text-navy">{title}</p><p className="text-sm text-slate-600">{text}</p>
          </Reveal>
        ))}
      </div>
    </>
  )
}

export function Contact() {
  const [f, setF] = useState({ name: '', message: '' })
  const [err, setErr] = useState('')
  const send = (e) => {
    e.preventDefault()
    if (f.name.trim().length < 2 || f.message.trim().length < 5) return setErr('Indiquez votre nom et un message (5 caractères minimum).')
    setErr('')
    window.open(waLink(`Bonjour GGBS Boutique 👋\nJe suis ${f.name.trim()}.\n${f.message.trim()}`), '_blank', 'noopener')
  }
  return (
    <>
      <Seo title="Contact" description={`Contactez GGBS Boutique sur WhatsApp au ${WHATSAPP_DISPLAY}.`} />
      <PageHeader title="Contact" subtitle="Une question, un conseil ? Nous vous répondons rapidement." />
      <div className="max-w-[1000px] mx-auto px-4 sm:px-7 py-10 grid md:grid-cols-2 gap-6">
        <Reveal className="space-y-3">
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 bg-white rounded-2xl shadow-card p-5 hover:-translate-y-0.5 transition">
            <span className="w-12 h-12 rounded-full bg-wa text-white grid place-items-center"><WhatsAppIcon className="w-6 h-6" /></span>
            <span><b className="text-navy block">WhatsApp</b>{WHATSAPP_DISPLAY}</span>
          </a>
          <a href={`tel:+${WHATSAPP_NUMBER}`} className="flex items-center gap-4 bg-white rounded-2xl shadow-card p-5 hover:-translate-y-0.5 transition">
            <span className="w-12 h-12 rounded-full bg-brand-orange text-white grid place-items-center"><Phone className="w-5 h-5" /></span>
            <span><b className="text-navy block">Téléphone</b>{WHATSAPP_DISPLAY}</span>
          </a>
          <div className="flex items-center gap-4 bg-white rounded-2xl shadow-card p-5">
            <span className="w-12 h-12 rounded-full bg-navy text-white grid place-items-center"><MapPin className="w-5 h-5" /></span>
            <span><b className="text-navy block">Localisation</b>Sénégal</span>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <form onSubmit={send} noValidate className="bg-white rounded-2xl shadow-card p-6 space-y-3">
            <h2 className="font-bold text-navy text-lg">Écrivez-nous</h2>
            <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Votre nom" aria-label="Votre nom"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-orange outline-none" />
            <textarea value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} rows={5} placeholder="Votre message" aria-label="Votre message"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-orange outline-none" />
            {err && <p className="text-sm text-red-600">{err}</p>}
            <button className="w-full inline-flex justify-center items-center gap-2 bg-wa text-white font-semibold py-3.5 rounded-full hover:brightness-110"><WhatsAppIcon className="w-5 h-5" /> Envoyer sur WhatsApp</button>
          </form>
        </Reveal>
      </div>
    </>
  )
}

const TODO = <span className="bg-amber-100 text-amber-900 px-1 rounded">[à compléter par GGBS]</span>

const LEGAL = {
  confidentialite: {
    title: 'Politique de confidentialité',
    body: [
      ['Données collectées', <>Lors d’une commande, nous recueillons votre nom, votre numéro de téléphone, votre adresse de livraison et le contenu de votre commande. Vos favoris et votre panier sont conservés uniquement sur votre appareil.</>],
      ['Utilisation', <>Ces données servent exclusivement au traitement, à la livraison et au suivi de votre commande, notamment via WhatsApp.</>],
      ['Conservation', <>Durée de conservation des données : {TODO}.</>],
      ['Vos droits', <>Conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel, vous pouvez demander l’accès, la rectification ou la suppression de vos données en nous écrivant sur WhatsApp au {WHATSAPP_DISPLAY}.</>],
    ],
  },
  cgv: {
    title: 'Conditions générales de vente',
    body: [
      ['Objet', <>Les présentes conditions régissent les ventes réalisées par GGBS Boutique, boutique de GGBS — Guiss Guiss Bou Sori.</>],
      ['Prix', <>Les prix sont indiqués en francs CFA (XOF). Les prix promotionnels s’appliquent pendant la durée de la promotion affichée.</>],
      ['Commande', <>La commande est enregistrée sur le site puis transmise sur WhatsApp. Elle n’est définitive qu’après confirmation par GGBS Boutique. L’envoi du message WhatsApp ne vaut pas paiement.</>],
      ['Paiement', <>Modes de paiement acceptés : {TODO}.</>],
      ['Retours et réclamations', <>Conditions de retour et d’échange : {TODO}.</>],
    ],
  },
  livraison: {
    title: 'Conditions de livraison',
    body: [
      ['Zone', <>Livraison partout au Sénégal.</>],
      ['Délais', <>Délais indicatifs : {TODO}.</>],
      ['Frais', <>Les frais de livraison vous sont communiqués sur WhatsApp lors de la confirmation de commande. Grille tarifaire : {TODO}.</>],
      ['Réception', <>Merci de vérifier vos articles à la réception et de nous signaler tout problème sur WhatsApp.</>],
    ],
  },
}

export function Legal({ page }) {
  const { title, body } = LEGAL[page]
  return (
    <>
      <Seo title={title} />
      <PageHeader title={title} />
      <article className="max-w-3xl mx-auto px-4 sm:px-7 py-10 space-y-6">
        {body.map(([h, t]) => (
          <section key={h}><h2 className="font-bold text-navy text-lg">{h}</h2><p className="mt-1 text-brand-ink/80 leading-relaxed">{t}</p></section>
        ))}
        <p className="text-xs text-slate-500">Dernière mise à jour : décembre 2026.</p>
      </article>
    </>
  )
}

export function NotFound() {
  return (
    <div className="py-24 text-center px-4">
      <Seo title="Page introuvable" />
      <p className="text-7xl font-extrabold italic text-brand-orange">404</p>
      <p className="mt-2 text-navy text-xl font-semibold">Cette page n’existe pas.</p>
      <Link to="/" className="mt-6 inline-block bg-navy text-white px-6 py-3 rounded-full font-semibold">Retour à l’accueil</Link>
    </div>
  )
}
