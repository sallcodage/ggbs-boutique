"""Charge le catalogue initial GGBS Boutique avec les photos réelles des produits.

Usage : python manage.py seed_ggbs
"""
from datetime import date
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand

from catalog.models import Category, Product, Promotion, PromotionLine

SEED = Path(__file__).resolve().parents[3] / "seed_images"

OIL = "Huile parfumée en flacon compte-gouttes de 10 ml."
BAG = "Sac en toile illustré, idéal au quotidien. Illustration imprimée d'origine."

PRODUCTS = [
    # (catégorie, nom, sous-titre, description, prix, promo, image, phare)
    ("huiles-parfumees", "Love Don't be shy", "Huile parfumée – 10 ml", OIL, 1500, 1200, "p-love.jpg", True),
    ("huiles-parfumees", "Kayali litchi", "Huile parfumée – 10 ml", OIL, 1500, 1200, "p-kayali.jpg", True),
    ("huiles-parfumees", "Oud and roses", "Huile parfumée – 10 ml", OIL, 1500, 1200, "p-oud.jpg", True),
    ("huiles-parfumees", "Madawi gold", "Huile parfumée – 10 ml", OIL, 1500, 1200, "p-madawi.jpg", True),
    ("sacs", "Sac Toile – Fille Rose", "Sac en toile illustré", BAG, 3000, 2500, "s-fille-rose.jpg", True),
    ("sacs", "Sac Toile – Afro Chic", "Sac en toile illustré", BAG, 3000, 2500, "s-afro-chic.jpg", True),
    ("sacs", "Sac Toile – Black Woman", "Sac en toile illustré", BAG, 3000, 2500, "s-black-woman.jpg", True),
    ("sacs", "Sac Toile – Reine Afro", "Sac en toile illustré", BAG, 3000, 2500, "s-reine-afro.jpg", True),
    ("huiles-parfumees", "Nuit du trésor", "Huile parfumée – 10 ml", OIL, 1500, 1200, "p-nuit.jpg", False),
]


class Command(BaseCommand):
    help = "Initialise catégories, produits et promotion de décembre."

    def add_arguments(self, parser):
        parser.add_argument("--stock", type=int, default=10, help="Stock initial par produit (à ajuster).")

    def handle(self, *args, **opts):
        oils, _ = Category.objects.get_or_create(
            slug="huiles-parfumees",
            defaults={"name": "Huiles parfumées", "order": 1,
                      "description": "Des huiles parfumées en petits flacons, pour un parfum d'exception au quotidien."},
        )
        bags, _ = Category.objects.get_or_create(
            slug="sacs",
            defaults={"name": "Sacs", "order": 2,
                      "description": "Des sacs en toile illustrés, pochettes et accessoires assortis."},
        )
        cats = {"huiles-parfumees": oils, "sacs": bags}
        for cat, name, sub, desc, price, promo, img, featured in PRODUCTS:
            if Product.objects.filter(name=name).exists():
                continue
            p = Product(category=cats[cat], name=name, subtitle=sub, description=desc, price=price,
                        promo_price=promo, stock=opts["stock"], is_featured=featured)
            with open(SEED / img, "rb") as fh:
                p.image.save(img, File(fh), save=False)
            p.save()
            self.stdout.write(f"  + {name}")

        promo, created = Promotion.objects.get_or_create(
            title="Promotion de décembre",
            defaults={"start_date": date(2026, 12, 9), "end_date": date(2026, 12, 31), "is_active": True},
        )
        if created:
            PromotionLine.objects.create(promotion=promo, category=oils, old_price=1500, new_price=1200)
            PromotionLine.objects.create(promotion=promo, category=bags, old_price=3000, new_price=2500)
        self.stdout.write(self.style.SUCCESS(
            "Catalogue prêt. Stocks provisoires : renseignez les quantités réelles depuis l'administration."))
