# GGBS Boutique — Site e-commerce

Boutique en ligne officielle de **GGBS Boutique** (une boutique de GGBS — Guiss Guiss Bou Sori) : huiles parfumées et sacs en toile illustrés, commandes enregistrées en base puis envoyées sur WhatsApp.

| Couche | Technologies |
|---|---|
| Frontend | React 18 · Vite · Tailwind CSS · React Router · Zustand · Axios · Lucide |
| Backend | Python · Django 5 · Django REST Framework · SimpleJWT |
| Base de données | PostgreSQL |

## Structure

```
ggbs-boutique/
├── backend/
│   ├── config/            # settings (.env), urls
│   ├── catalog/           # Category, Product, Promotion, PromotionLine + API + seed
│   ├── orders/            # Order, OrderItem + API (prix recalculés côté serveur)
│   ├── seed_images/       # photos réelles des produits (extraites de la maquette)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── components/    # Header, HomeSections, ProductCard, Layout (footer), ui
        ├── pages/         # Home, Shop, ProductDetail, Cart, Checkout, InfoPages
        ├── pages/admin/   # connexion, tableau de bord, produits, catégories, commandes, promotions
        ├── services/api.js
        ├── store/         # panier, favoris (localStorage), auth (JWT)
        └── utils/format.js  # FCFA, liens WhatsApp encodés
```

## Installation locale

### 1. Base PostgreSQL
```bash
sudo -u postgres psql -c "CREATE USER ggbs WITH PASSWORD 'ggbs' CREATEDB;"
sudo -u postgres psql -c "CREATE DATABASE ggbs OWNER ggbs;"
```

### 2. Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # puis renseigner DJANGO_SECRET_KEY
python manage.py migrate
python manage.py seed_ggbs    # catégories, 9 produits avec photos, promotion de décembre
python manage.py createsuperuser
python manage.py test catalog # 8 tests
python manage.py runserver    # http://127.0.0.1:8000
```
> `seed_ggbs` crée un stock provisoire de 10 par produit (`--stock N` pour changer). Mettez les quantités réelles depuis l'administration.

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                   # http://localhost:5173 (proxy /api et /media vers Django)
```

- Site : http://localhost:5173
- Administration React : http://localhost:5173/admin
- Admin Django (secours) : http://127.0.0.1:8000/django-admin/

## API REST

| Méthode | Route | Accès |
|---|---|---|
| GET | `/api/products/?category__slug=sacs&search=oud&ordering=price&is_featured=true` | public |
| GET | `/api/products/<slug>/` | public |
| POST/PATCH/DELETE | `/api/products/` · `/api/products/<slug>/` (multipart pour la photo) | admin |
| GET / CRUD | `/api/categories/` | public / admin |
| GET | `/api/promotion/current/` | public |
| CRUD | `/api/promotions/` | admin |
| POST | `/api/orders/` (`customer_name`, `phone`, `address`, `note`, `items:[{product, quantity}]`) | public, limité à 20/h |
| GET / PATCH | `/api/orders/` · `/api/orders/<id>/` (statut) | admin |
| GET | `/api/admin/dashboard/` | admin |
| POST | `/api/auth/login/` · `/api/auth/refresh/` | JWT |

## Règles métier

- **Prix** : le client n'envoie que produits + quantités ; le serveur recalcule les prix et le total.
- **Promotion** : le prix promo d'un produit ne s'applique que si une promotion est *activée* et dans ses dates. Désactiver la promotion dans l'admin masque la bannière et rétablit les prix initiaux.
- **Stock** : réservé à la création de la commande, restitué si la commande passe à « Annulée ». Commande refusée si stock insuffisant.
- **WhatsApp** : numéro unique `+221 77 116 24 87` (`VITE_WHATSAPP_NUMBER`). La commande est enregistrée **avant** l'ouverture de WhatsApp, avec un récapitulatif encodé (produits, quantités, prix, total, référence). L'ouverture de WhatsApp n'est pas une confirmation de paiement.
- **Photos** : l'original téléversé est conservé ; une version WEBP optimisée (1000 px max) est générée automatiquement. JPG/PNG/WEBP, 5 Mo max, contenu vérifié par Pillow.
- **Réseaux sociaux** : affichés uniquement si leur URL est renseignée dans `frontend/.env`.

## Sécurité

**Accès administrateur** : aucun lien public ne mène à l'admin. Choisissez des adresses secrètes avec `VITE_ADMIN_PATH` (espace admin React) et `DJANGO_ADMIN_URL` (admin Django) ; l'ancienne adresse `/admin` affiche alors une page 404. Même avec l'adresse, rien n'est accessible sans identifiant : toutes les routes de gestion de l'API répondent 401 sans jeton JWT administrateur. Les pages admin sont exclues des moteurs de recherche (`noindex`).


JWT (60 min, refresh 7 j) · routes admin protégées (`IsAdminUser`) · mots de passe hachés Django (10 caractères min.) · secrets dans `.env` · CORS restreint · ORM (pas de SQL brut) · validation front + back (téléphone sénégalais, adresse, quantités) · limitation de débit sur commandes et connexion.

## Déploiement sur Render (base + API + site)

Le fichier `render.yaml` crée tout en une fois : PostgreSQL `ggbs-db`, l'API `ggbs-api` et le site `ggbs-boutique`.

1. **Cloudinary** (photos durables, gratuit) : créez un compte sur cloudinary.com et copiez la *API Environment variable* (`cloudinary://…`). Sans elle, les photos sont perdues à chaque redémarrage du serveur gratuit.
2. **GitHub** : poussez le dossier `ggbs-boutique` dans un dépôt.
   ```bash
   cd ggbs-boutique
   git init && git add . && git commit -m "GGBS Boutique"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/ggbs-boutique.git
   git push -u origin main
   ```
3. **Render** : dashboard.render.com → *New* → *Blueprint* → choisissez le dépôt → Render lit `render.yaml`.
4. Renseignez les variables demandées : `CLOUDINARY_URL`, `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL`, `DJANGO_SUPERUSER_PASSWORD` (10 caractères min.) → *Apply*.
5. Attendez la fin des 3 builds (5 à 10 min). Le build de l'API applique les migrations, charge le catalogue (`seed_ggbs`) et crée l'administrateur.
6. Site : `https://ggbs-boutique.onrender.com` · Admin : `/admin` · API : `https://ggbs-api.onrender.com/api/products/`

**Si Render attribue un autre nom** (nom déjà pris) : mettez à jour `VITE_API_URL` sur le site, puis `CORS_ALLOWED_ORIGINS` et `CSRF_TRUSTED_ORIGINS` sur l'API, et relancez un déploiement (*Manual Deploy*).

**Limites de l'offre gratuite** : l'API s'endort après 15 min sans visite (premier chargement ≈ 1 min, le site affiche des cartes de chargement) ; la base PostgreSQL gratuite expire après 30 jours. Pour de vrais clients, passez l'API en *Starter* et la base en offre payante.

**Nom de domaine** (ex. ggbs.sn) : *Settings → Custom Domains* du site, puis ajoutez le domaine aux variables CORS/CSRF de l'API.

### Alternative
Frontend sur Vercel/Netlify (`vercel.json` et `public/_redirects` fournis, variable `VITE_API_URL`) et API sur Render ou Railway avec `build.sh` et `gunicorn config.wsgi`.

## Mode aperçu

Avec `VITE_DEMO_FALLBACK=true` uniquement (aperçu statique), si l'API est injoignable le frontend affiche le catalogue de démonstration (identique au seed) avec un bandeau « Mode aperçu » ; les commandes ne sont alors pas enregistrées.

## À fournir par GGBS

- Photos originales haute définition (les visuels actuels sont extraits de la maquette).
- Logos en PNG transparent / SVG.
- URL Instagram, TikTok, Facebook.
- Modalités de paiement, délais et frais de livraison, conditions de retour (zones « [à compléter par GGBS] » des pages légales).
