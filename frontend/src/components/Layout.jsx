import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { CheckCircle2, MapPin, Phone, WifiOff } from 'lucide-react'
import logo from '../assets/logo.png'
import { NAV_LINKS, SOCIALS, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../config'
import { isOffline } from '../services/api'
import { useToast } from '../store/shop'
import { waLink } from '../utils/format'
import Header, { TopBar } from './Header'
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './icons'

function Footer() {
  const socials = [
    { key: 'whatsapp', label: 'WhatsApp', Icon: WhatsAppIcon },
    { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
    { key: 'tiktok', label: 'TikTok', Icon: TikTokIcon },
    { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  ].filter((s) => SOCIALS[s.key])
  const H = ({ children }) => (
    <h3 className="text-white font-semibold text-[17px] mb-4 relative pb-2 after:absolute after:left-0 after:bottom-0 after:w-10 after:h-[3px] after:rounded-full after:bg-brand-orange">{children}</h3>
  )
  return (
    <footer className="bg-navy text-white/85 mt-14">
      <div className="max-w-[1230px] mx-auto px-5 sm:px-8 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1.4fr_1fr]">
        <div>
          <Link to="/" className="inline-block bg-white rounded-2xl px-4 py-2 shadow-lg hover:scale-[1.02] transition">
            <img src={logo} alt="GGBS Boutique" className="h-14 w-auto" loading="lazy" />
          </Link>
          <p className="mt-4 text-[14px] leading-relaxed">Votre boutique en ligne d’huiles parfumées et de sacs créatifs au Sénégal. Découvrez notre sélection de produits alliant élégance, qualité et style.</p>
          <p className="mt-3 text-[14px] text-brand-gold font-medium">Une boutique de GGBS — Guiss Guiss Bou Sori.</p>
        </div>
        <nav aria-label="Liens rapides">
          <H>Liens rapides</H>
          <ul className="space-y-2.5 text-[14px]">
            {NAV_LINKS.map((l) => (
              <li key={l.to}><Link to={l.to} className="hover:text-brand-orange hover:pl-1 transition-all">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <H>Contact</H>
          <ul className="space-y-3 text-[14px]">
            <li><a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-brand-orange transition"><WhatsAppIcon className="w-5 h-5 text-[#3ddc6a]" /> <span>WhatsApp : <span className="whitespace-nowrap">{WHATSAPP_DISPLAY}</span></span></a></li>
            <li><a href={`tel:+${WHATSAPP_NUMBER}`} className="flex items-center gap-3 hover:text-brand-orange transition"><Phone className="w-5 h-5 text-brand-orange" /> <span>Téléphone : <span className="whitespace-nowrap">{WHATSAPP_DISPLAY}</span></span></a></li>
            <li className="flex items-center gap-3"><MapPin className="w-5 h-5 text-brand-orange" /> Localisation : Sénégal</li>
          </ul>
        </div>
        <div>
          <H>Réseaux sociaux</H>
          <div className="flex gap-3">
            {socials.map(({ key, label, Icon }) => (
              <a key={key} href={SOCIALS[key]} target="_blank" rel="noopener noreferrer" aria-label={label}
                className="w-11 h-11 rounded-full bg-white/10 grid place-items-center hover:bg-brand-orange hover:-translate-y-1 transition">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-white/60">Suivez nos nouveautés et commandez directement sur WhatsApp.</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1230px] mx-auto px-5 sm:px-8 py-5 flex flex-col md:flex-row gap-3 items-center justify-between text-[13px] text-white/70 text-center">
          <p>© 2026 GGBS Boutique. Tous droits réservés. <span className="block sm:inline">Une boutique de Guiss Guiss Bou Sori.</span></p>
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1" aria-label="Informations légales">
            <Link to="/politique-de-confidentialite" className="hover:text-brand-orange">Politique de confidentialité</Link>
            <Link to="/conditions-generales-de-vente" className="hover:text-brand-orange">Conditions générales de vente</Link>
            <Link to="/conditions-de-livraison" className="hover:text-brand-orange">Conditions de livraison</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}

function Toast() {
  const msg = useToast((s) => s.message)
  if (!msg) return null
  return (
    <div className="fixed z-[70] bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 bg-navy text-white pl-4 pr-5 py-3 rounded-full shadow-pill flex items-center gap-2 text-sm animate-fadeUp" role="status">
      <CheckCircle2 className="w-5 h-5 text-brand-orange" /> {msg}
    </div>
  )
}

function FloatingWhatsApp() {
  return (
    <a href={waLink('Bonjour GGBS Boutique 👋')} target="_blank" rel="noopener noreferrer" aria-label="Discuter sur WhatsApp"
      className="fixed z-40 right-4 bottom-4 sm:right-6 sm:bottom-6 w-14 h-14 rounded-full bg-wa text-white grid place-items-center shadow-xl animate-pulseRing hover:scale-110 transition">
      <WhatsAppIcon className="w-8 h-8" />
    </a>
  )
}

function OfflineBanner() {
  const [off, setOff] = useState(isOffline())
  useEffect(() => {
    const on = () => setOff(true)
    window.addEventListener('ggbs:offline', on)
    return () => window.removeEventListener('ggbs:offline', on)
  }, [])
  if (!off) return null
  return (
    <div className="bg-amber-50 text-amber-900 text-[13px] text-center px-4 py-2 flex items-center justify-center gap-2">
      <WifiOff className="w-4 h-4 shrink-0" /> Mode aperçu : l’API n’est pas joignable, catalogue de démonstration affiché. Les commandes ne sont pas enregistrées.
    </div>
  )
}

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] bg-white px-3 py-2 rounded">Aller au contenu</a>
      <TopBar />
      <Header />
      <OfflineBanner />
      <main id="contenu" className="flex-1"><Outlet /></main>
      <Footer />
      <FloatingWhatsApp />
      <Toast />
    </div>
  )
}
