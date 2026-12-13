/**
 * Catalogue de secours, identique au seed Django (manage.py seed_ggbs).
 * Utilisé UNIQUEMENT quand l'API est injoignable (aperçu statique) :
 * l'interface affiche alors un bandeau « mode aperçu » et les commandes
 * ne sont pas enregistrées en base.
 */
import pLove from '../assets/products/p-love.jpg'
import pKayali from '../assets/products/p-kayali.jpg'
import pOud from '../assets/products/p-oud.jpg'
import pMadawi from '../assets/products/p-madawi.jpg'
import pNuit from '../assets/products/p-nuit.jpg'
import sRose from '../assets/products/s-fille-rose.jpg'
import sAfro from '../assets/products/s-afro-chic.jpg'
import sBlack from '../assets/products/s-black-woman.jpg'
import sReine from '../assets/products/s-reine-afro.jpg'

const OIL = 'Huile parfumée en flacon compte-gouttes de 10 ml.'
const BAG = "Sac en toile illustré, idéal au quotidien. Illustration imprimée d'origine."

export const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Huiles parfumées', slug: 'huiles-parfumees', description: "Des huiles parfumées en petits flacons, pour un parfum d'exception au quotidien." },
  { id: 2, name: 'Sacs', slug: 'sacs', description: 'Des sacs en toile illustrés, pochettes et accessoires assortis.' },
]

const rows = [
  [1, "Love Don't be shy", 'love-dont-be-shy', 1, pLove, true],
  [2, 'Kayali litchi', 'kayali-litchi', 1, pKayali, true],
  [3, 'Oud and roses', 'oud-and-roses', 1, pOud, true],
  [4, 'Madawi gold', 'madawi-gold', 1, pMadawi, true],
  [5, 'Sac Toile – Fille Rose', 'sac-toile-fille-rose', 2, sRose, true],
  [6, 'Sac Toile – Afro Chic', 'sac-toile-afro-chic', 2, sAfro, true],
  [7, 'Sac Toile – Black Woman', 'sac-toile-black-woman', 2, sBlack, true],
  [8, 'Sac Toile – Reine Afro', 'sac-toile-reine-afro', 2, sReine, true],
  [9, 'Nuit du trésor', 'nuit-du-tresor', 1, pNuit, false],
]

export const FALLBACK_PRODUCTS = rows.map(([id, name, slug, cat, image_url, is_featured]) => {
  const oil = cat === 1
  return {
    id, name, slug, image_url, is_featured, stock: 10, is_active: true,
    category: cat,
    category_slug: oil ? 'huiles-parfumees' : 'sacs',
    category_name: oil ? 'Huiles parfumées' : 'Sacs',
    subtitle: oil ? 'Huile parfumée – 10 ml' : 'Sac en toile illustré',
    description: oil ? OIL : BAG,
    price: oil ? 1500 : 3000,
    promo_price: oil ? 1200 : 2500,
    current_price: oil ? 1200 : 2500,
    on_promotion: true,
    created_at: new Date(2026, 11, id).toISOString(),
  }
})

export const FALLBACK_PROMOTION = {
  id: 1, title: 'Promotion de décembre', start_date: '2026-12-09', end_date: '2026-12-31', is_active: true, is_running: true,
  lines: [
    { id: 1, category: 1, category_name: 'Huiles parfumées', old_price: 1500, new_price: 1200 },
    { id: 2, category: 2, category_name: 'Sacs', old_price: 3000, new_price: 2500 },
  ],
}
