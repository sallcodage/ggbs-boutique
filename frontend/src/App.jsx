import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import { ADMIN_PATH } from './config'
import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout, { OrderConfirmed } from './pages/Checkout'
import { About, Account, Contact, Favorites, Legal, NotFound } from './pages/InfoPages'
import {
  AdminCategories, AdminLayout, AdminLogin, AdminOrders, AdminProducts, AdminPromotions, Dashboard,
} from './pages/admin/Admin'

// VITE_HASH_ROUTER=true pour un hébergement statique sans réécriture d'URL
const Router = import.meta.env.VITE_HASH_ROUTER === 'true' ? HashRouter : BrowserRouter

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="boutique" element={<Shop />} />
          <Route path="produit/:slug" element={<ProductDetail />} />
          <Route path="panier" element={<Cart />} />
          <Route path="commande" element={<Checkout />} />
          <Route path="commande/confirmee" element={<OrderConfirmed />} />
          <Route path="favoris" element={<Favorites />} />
          <Route path="compte" element={<Account />} />
          <Route path="a-propos" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="politique-de-confidentialite" element={<Legal page="confidentialite" />} />
          <Route path="conditions-generales-de-vente" element={<Legal page="cgv" />} />
          <Route path="conditions-de-livraison" element={<Legal page="livraison" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path={`${ADMIN_PATH}/connexion`} element={<AdminLogin />} />
        <Route path={ADMIN_PATH} element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="produits" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="commandes" element={<AdminOrders />} />
          <Route path="promotions" element={<AdminPromotions />} />
        </Route>
      </Routes>
    </Router>
  )
}
