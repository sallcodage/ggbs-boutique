import { WHATSAPP_NUMBER } from '../config'

/** 1200 → « 1 200 FCFA » (espace insécable fine, comme sur la maquette) */
export const fcfa = (n) => `${Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}\u00A0FCFA`

export const waLink = (text = '') =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** Récapitulatif complet pour WhatsApp, construit à partir de la commande enregistrée */
export function orderMessage({ reference, customer_name, phone, address, items, total, note }) {
  const lines = items.map(
    (it) => `• ${it.product_name} × ${it.quantity} — ${fcfa(it.unit_price)} = ${fcfa(it.unit_price * it.quantity)}`,
  )
  return [
    'Bonjour GGBS Boutique 👋',
    reference ? `Je souhaite confirmer ma commande *${reference}* :` : 'Je souhaite passer cette commande :',
    '',
    ...lines,
    '',
    `*Total : ${fcfa(total)}*`,
    '',
    `Nom : ${customer_name}`,
    `Téléphone : ${phone}`,
    `Adresse de livraison : ${address}`,
    note ? `Note : ${note}` : null,
    '',
    'Merci de me confirmer la disponibilité et les modalités de livraison.',
  ].filter((l) => l !== null).join('\n')
}

export const productQuestion = (p) =>
  `Bonjour GGBS Boutique 👋\nJe suis intéressé(e) par : *${p.name}* (${fcfa(p.current_price)}).\nEst-il disponible ?`

export const fmtDate = (iso, opts = { day: '2-digit', month: 'long' }) =>
  new Date(iso).toLocaleDateString('fr-FR', opts)
