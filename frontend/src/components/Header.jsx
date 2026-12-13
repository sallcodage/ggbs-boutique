import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Headset, Heart, Menu, Search, ShieldCheck, ShoppingCart, Truck, User, X } from 'lucide-react'
import logo from '../assets/logo.png'
import { NAV_LINKS } from '../config'
import { cartCount, useCart, useFavorites } from '../store/shop'

const PERKS = [
  { icon: Truck, label: 'Livraison rapide partout au Sénégal' },
  { icon: ShieldCheck, label: 'Produits de qualité' },
  { icon: Headset, label: 'Service client réactif' },
]

export function TopBar() {
  const Item = ({ icon: Icon, label }) => (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <Icon className="w-6 h-6 text-brand-orange" strokeWidth={1.8} />
      <span>{label}</span>
    </span>
  )
  return (
    <div className="bg-navy text-white text-[14px] sm:text-[15px] h-11 sm:h-12 flex items-center overflow-hidden">
      {/* Ordinateur : 3 éléments séparés comme sur la maquette */}
      <div className="hidden md:flex w-full items-center justify-center gap-8 lg:gap-10">
        {PERKS.map((p, i) => (
          <span key={p.label} className="flex items-center gap-8 lg:gap-10">
            {i > 0 && <span className="text-white/60">|</span>}
            <Item {...p} />
          </span>
        ))}
      </div>
      {/* Mobile : défilement continu */}
      <div className="md:hidden flex w-max animate-marquee gap-10 pr-10">
        {[...PERKS, ...PERKS].map((p, i) => <Item key={i} {...p} />)}
      </div>
    </div>
  )
}

function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState('')
  const input = useRef(null)
  const navigate = useNavigate()
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50) }, [open])
  if (!open) return null
  const submit = (e) => {
    e.preventDefault()
    navigate(`/boutique?q=${encodeURIComponent(q.trim())}`)
    onClose()
  }
  return (
    <div className="fixed inset-0 z-[60] bg-navy/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white rounded-2xl shadow-pill p-2 flex items-center gap-2 animate-fadeUp" role="search">
        <Search className="w-5 h-5 text-slate-400 ml-3" />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une huile, un sac…"
          className="flex-1 py-3 outline-none text-[16px]" aria-label="Rechercher un produit" />
        <button className="bg-brand-orange text-white font-semibold px-5 py-2.5 rounded-xl hover:brightness-105">Rechercher</button>
        <button type="button" onClick={onClose} className="p-2 text-slate-500" aria-label="Fermer"><X className="w-5 h-5" /></button>
      </form>
    </div>
  )
}

function MobileMenu({ open, onClose }) {
  const favCount = useFavorites((s) => s.items.length)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-navy/50 backdrop-blur-[2px]" onClick={onClose} />
      <nav className="absolute left-0 top-0 h-full w-[82%] max-w-sm bg-white shadow-2xl animate-slideIn flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <img src={logo} alt="GGBS Boutique" className="h-12 w-auto" />
          <button onClick={onClose} className="p-2 text-navy" aria-label="Fermer le menu"><X className="w-7 h-7" /></button>
        </div>
        <ul className="p-3 flex-1">
          {NAV_LINKS.map((l, i) => (
            <li key={l.to} className="animate-fadeUp" style={{ animationDelay: `${i * 45}ms` }}>
              <Link to={l.to} onClick={onClose} className="block px-4 py-3.5 rounded-xl text-[17px] font-semibold text-navy hover:bg-brand-cream hover:text-brand-orange transition">
                {l.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 border-t pt-2">
            <Link to="/favoris" onClick={onClose} className="flex items-center gap-3 px-4 py-3 text-navy font-medium"><Heart className="w-5 h-5 text-brand-orange" /> Mes favoris ({favCount})</Link>
            <Link to="/compte" onClick={onClose} className="flex items-center gap-3 px-4 py-3 text-navy font-medium"><User className="w-5 h-5 text-brand-orange" /> Mon compte</Link>
          </li>
        </ul>
        <p className="p-4 text-xs text-slate-500">Une boutique de GGBS — Guiss Guiss Bou Sori.</p>
      </nav>
    </div>
  )
}

export default function Header() {
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const items = useCart((s) => s.items)
  const bump = useCart((s) => s.bump)
  const count = cartCount(items)
  const loc = useLocation()

  useEffect(() => { setMenu(false); window.scrollTo({ top: 0 }) }, [loc.pathname, loc.search])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { document.body.style.overflow = menu || search ? 'hidden' : '' }, [menu, search])

  const isActive = (to) => {
    const [path, qs] = to.split('?')
    if (!qs) return loc.pathname === path
    return loc.pathname === path && loc.search.includes(qs)
  }

  return (
    <>
      <header className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? 'shadow-[0_6px_20px_-12px_rgba(16,36,95,.35)]' : ''}`}>
        <div className={`max-w-[1280px] mx-auto grid grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-14 transition-all duration-300 ${scrolled ? 'h-[70px]' : 'h-[78px] sm:h-[88px]'}`}>
          <button onClick={() => setMenu(true)} className="justify-self-start p-1 -ml-1 text-navy hover:text-brand-orange transition" aria-label="Ouvrir le menu">
            <Menu className="w-9 h-9 sm:w-10 sm:h-10" strokeWidth={1.6} />
          </button>
          <Link to="/" aria-label="GGBS Boutique — Accueil" className="block">
            <img src={logo} alt="GGBS Boutique" width="215" height="87"
              className={`w-auto transition-all duration-300 ${scrolled ? 'h-[54px]' : 'h-[60px] sm:h-[78px]'}`} />
          </Link>
          <div className="justify-self-end flex items-center gap-3 sm:gap-9 text-navy">
            <button onClick={() => setSearch(true)} className="p-1 hover:text-brand-orange hover:scale-110 transition" aria-label="Rechercher">
              <Search className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1.8} />
            </button>
            <Link to="/compte" className="p-1 hover:text-brand-orange hover:scale-110 transition" aria-label="Mon compte">
              <User className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={1.8} />
            </Link>
            <Link to="/panier" className="relative p-1 hover:text-brand-orange transition" aria-label={`Panier : ${count} article(s)`}>
              <ShoppingCart className="w-8 h-8 sm:w-9 sm:h-9" strokeWidth={1.8} />
              <span key={bump} className={`absolute -top-1.5 -right-2 min-w-[24px] h-6 px-1 rounded-full bg-brand-orange text-white text-[13px] font-bold grid place-items-center ring-2 ring-white ${bump ? 'animate-bump' : ''}`}>
                {count}
              </span>
            </Link>
          </div>
        </div>
        {/* Navigation horizontale (ordinateur) */}
        <nav className="hidden lg:block border-t border-slate-100" aria-label="Navigation principale">
          <ul className="flex justify-center gap-1 py-1.5">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={`relative px-4 py-2 text-[15px] font-semibold transition group ${isActive(l.to) ? 'text-brand-orange' : 'text-navy hover:text-brand-orange'}`}>
                  {l.label}
                  <span className={`absolute left-4 right-4 -bottom-0.5 h-[2px] bg-brand-orange rounded-full origin-left transition-transform duration-300 ${isActive(l.to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  )
}
