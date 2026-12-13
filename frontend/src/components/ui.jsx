import { useEffect, useRef, useState } from 'react'

/** Apparition douce au défilement (respecte prefers-reduced-motion via CSS) */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return setShown(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`${className} ${shown ? 'animate-fadeUp' : 'opacity-0'}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

export function SectionTitle({ children, as: Tag = 'h2' }) {
  return (
    <Reveal className="flex items-center justify-center gap-4 sm:gap-5 mb-5 sm:mb-6">
      <span className="h-[3px] w-8 xs:w-12 sm:w-20 shrink-0 rounded-full bg-brand-orange" />
      <Tag className="text-[22px] xs:text-[24px] sm:text-[30px] font-bold whitespace-nowrap text-navy tracking-tight text-center leading-tight">{children}</Tag>
      <span className="h-[3px] w-8 xs:w-12 sm:w-20 shrink-0 rounded-full bg-brand-orange" />
    </Reveal>
  )
}

export function Seo({ title, description }) {
  useEffect(() => {
    document.title = title ? `${title} | GGBS Boutique` : 'GGBS Boutique — Huiles parfumées & Sacs au Sénégal'
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
  return null
}

export function Spinner({ className = '' }) {
  return <div className={`w-8 h-8 border-[3px] border-brand-orange/30 border-t-brand-orange rounded-full animate-spin ${className}`} role="status" aria-label="Chargement" />
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white shadow-card overflow-hidden">
      <div className="aspect-[232/146] bg-brand-cream animate-pulse" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-slate-100 rounded animate-pulse" />
        <div className="h-5 w-1/3 bg-slate-100 rounded animate-pulse" />
      </div>
    </div>
  )
}

export function PageHeader({ title, subtitle }) {
  return (
    <div className="bg-gradient-to-r from-[#f6ebe1] via-brand-cream to-[#f6ebe1] py-9 sm:py-12 text-center px-4">
      <h1 className="text-3xl sm:text-4xl font-extrabold italic text-navy animate-fadeUp">{title}</h1>
      {subtitle && <p className="mt-2 text-slate-600 animate-fadeUp" style={{ animationDelay: '120ms' }}>{subtitle}</p>}
    </div>
  )
}
