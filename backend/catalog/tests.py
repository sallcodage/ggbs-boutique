from datetime import timedelta

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APITestCase

from orders.models import Order

from .models import Category, Product, Promotion, PromotionLine

def _png():
    from io import BytesIO
    from PIL import Image
    b = BytesIO()
    Image.new("RGB", (20, 20), "orange").save(b, "PNG")
    return b.getvalue()


PNG = _png()


def img(name="p.png"):
    return SimpleUploadedFile(name, PNG, content_type="image/png")


@override_settings(SECURE_SSL_REDIRECT=False)
class ShopTests(APITestCase):
    def setUp(self):
        self.cat = Category.objects.create(name="Huiles parfumées")
        self.p = Product.objects.create(category=self.cat, name="Oud", price=1500, promo_price=1200, stock=5, image=img())
        today = timezone.localdate()
        self.promo = Promotion.objects.create(start_date=today - timedelta(days=1), end_date=today + timedelta(days=5), is_active=True)
        PromotionLine.objects.create(promotion=self.promo, category=self.cat, old_price=1500, new_price=1200)
        self.admin = User.objects.create_superuser("admin", "a@a.sn", "MotDePasse!2026")

    def test_public_catalog_and_promo_price(self):
        r = self.client.get("/api/products/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data[0]["current_price"], 1200)
        self.assertTrue(r.data[0]["image_url"].endswith(".webp"))

    def test_promo_toggle(self):
        self.promo.is_active = False
        self.promo.save()
        self.assertEqual(self.client.get("/api/products/oud/").data["current_price"], 1500)

    def test_order_server_side_prices_and_stock(self):
        r = self.client.post("/api/orders/", {"customer_name": "Awa Ndiaye", "phone": "77 123 45 67",
                             "address": "Diamniadio", "items": [{"product": self.p.id, "quantity": 2}]}, format="json")
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(r.data["total"], 2400)
        self.p.refresh_from_db()
        self.assertEqual(self.p.stock, 3)

    def test_order_stock_insufficient(self):
        r = self.client.post("/api/orders/", {"customer_name": "Awa", "phone": "771234567", "address": "Dakar",
                             "items": [{"product": self.p.id, "quantity": 9}]}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_invalid_phone(self):
        r = self.client.post("/api/orders/", {"customer_name": "Awa", "phone": "12", "address": "Dakar",
                             "items": [{"product": self.p.id, "quantity": 1}]}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_admin_routes_protected(self):
        self.assertEqual(self.client.get("/api/orders/").status_code, 401)
        self.assertEqual(self.client.get("/api/admin/dashboard/").status_code, 401)
        self.assertEqual(self.client.post("/api/products/", {}).status_code, 401)

    def test_admin_flow(self):
        tok = self.client.post("/api/auth/login/", {"username": "admin", "password": "MotDePasse!2026"}).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + tok)
        r = self.client.post("/api/products/", {"category": self.cat.id, "name": "Madawi", "price": 1500,
                             "stock": 0, "image": img("m.png")}, format="multipart")
        self.assertEqual(r.status_code, 201, r.data)
        d = self.client.get("/api/admin/dashboard/").data
        self.assertEqual(d["total_products"], 2)
        self.assertEqual(d["out_of_stock"], 1)
        o = Order.objects.create(customer_name="X", phone="771234567", address="Dakar", total=100)
        r = self.client.patch(f"/api/orders/{o.id}/", {"status": "confirmee"}, format="json")
        self.assertEqual(r.data["status"], "confirmee")

    def test_bad_upload_rejected(self):
        tok = self.client.post("/api/auth/login/", {"username": "admin", "password": "MotDePasse!2026"}).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + tok)
        bad = SimpleUploadedFile("x.png", b"pas une image", content_type="image/png")
        r = self.client.post("/api/products/", {"category": self.cat.id, "name": "Bad", "price": 1, "image": bad}, format="multipart")
        self.assertEqual(r.status_code, 400)
