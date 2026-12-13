const env = import.meta.env

export const WHATSAPP_NUMBER = env.VITE_WHATSAPP_NUMBER || '221771162487'
export const WHATSAPP_DISPLAY = '+221 77 116 24 87'
export const API_URL = env.VITE_API_URL || ''

// Liens configurables : un réseau n'est affiché que si son URL est renseignée.
export const SOCIALS = {
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
  instagram: env.VITE_SOCIAL_INSTAGRAM || '',
  tiktok: env.VITE_SOCIAL_TIKTOK || '',
  facebook: env.VITE_SOCIAL_FACEBOOK || '',
}

export const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/boutique?categorie=huiles-parfumees', label: 'Huiles parfumées' },
  { to: '/boutique?categorie=sacs', label: 'Sacs' },
  { to: '/boutique?tri=nouveautes', label: 'Nouveautés' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
]

// Adresse secrète de l'administration (ex. VITE_ADMIN_PATH=gestion-ggbs-2026)
export const ADMIN_PATH = '/' + (env.VITE_ADMIN_PATH || 'admin').replace(/^\/+|\/+$/g, '')
