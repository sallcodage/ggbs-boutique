import secrets

from django.core.validators import RegexValidator
from django.db import models

from catalog.models import Product

phone_validator = RegexValidator(
    r"^(\+?221)?\s?7[05678]\s?\d{3}\s?\d{2}\s?\d{2}$",
    "Numéro sénégalais invalide (ex. 77 123 45 67).",
)


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = "nouvelle", "Nouvelle"
        CONFIRMED = "confirmee", "Confirmée"
        SHIPPING = "en_livraison", "En livraison"
        DELIVERED = "livree", "Livrée"
        CANCELLED = "annulee", "Annulée"

    reference = models.CharField(max_length=16, unique=True, editable=False)
    customer_name = models.CharField("nom du client", max_length=120)
    phone = models.CharField("téléphone", max_length=20, validators=[phone_validator])
    address = models.CharField("adresse de livraison", max_length=255)
    note = models.TextField(blank=True)
    total = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "commande"

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = "GGBS-" + secrets.token_hex(3).upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.reference


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    product_name = models.CharField(max_length=120)
    unit_price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField()

    @property
    def subtotal(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.quantity} × {self.product_name}"
