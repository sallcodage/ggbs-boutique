from io import BytesIO

from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify
from PIL import Image

MAX_IMAGE_MB = 5


def validate_image_size(f):
    if f.size > MAX_IMAGE_MB * 1024 * 1024:
        raise ValidationError(f"L'image ne doit pas dépasser {MAX_IMAGE_MB} Mo.")


class Category(models.Model):
    name = models.CharField("nom", max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True, blank=True)
    description = models.TextField(blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField("active", default=True)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "catégorie"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Promotion(models.Model):
    """Promotion globale (ex. Promotion de décembre), activable depuis l'administration."""

    title = models.CharField("titre", max_length=120, default="Promotion de décembre")
    start_date = models.DateField("début")
    end_date = models.DateField("fin")
    is_active = models.BooleanField("activée", default=False)

    class Meta:
        ordering = ["-start_date"]

    def clean(self):
        if self.end_date < self.start_date:
            raise ValidationError("La date de fin doit suivre la date de début.")

    @property
    def is_running(self):
        today = timezone.localdate()
        return self.is_active and self.start_date <= today <= self.end_date

    @classmethod
    def current(cls):
        today = timezone.localdate()
        return cls.objects.filter(is_active=True, start_date__lte=today, end_date__gte=today).first()

    def __str__(self):
        return self.title


class PromotionLine(models.Model):
    """Tarif affiché sur la bannière (ex. Huiles parfumées 1 500 → 1 200 FCFA)."""

    promotion = models.ForeignKey(Promotion, related_name="lines", on_delete=models.CASCADE)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    old_price = models.PositiveIntegerField("ancien prix (FCFA)")
    new_price = models.PositiveIntegerField("nouveau prix (FCFA)")

    class Meta:
        ordering = ["category__order"]

    def __str__(self):
        return f"{self.category} : {self.old_price} → {self.new_price}"


class Product(models.Model):
    category = models.ForeignKey(Category, related_name="products", on_delete=models.PROTECT)
    name = models.CharField("nom", max_length=120)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    subtitle = models.CharField("sous-titre", max_length=120, blank=True, help_text="Ex. Huile parfumée – 10 ml")
    description = models.TextField(blank=True)
    price = models.PositiveIntegerField("prix initial (FCFA)", validators=[MinValueValidator(1)])
    promo_price = models.PositiveIntegerField("prix promotionnel (FCFA)", null=True, blank=True)
    stock = models.PositiveIntegerField(default=0)
    image = models.ImageField(
        upload_to="products/originals/",
        validators=[FileExtensionValidator(["jpg", "jpeg", "png", "webp"]), validate_image_size],
    )
    image_web = models.ImageField(upload_to="products/web/", blank=True, editable=False)
    is_active = models.BooleanField("actif", default=True)
    is_featured = models.BooleanField("produit phare", default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "produit"

    def clean(self):
        if self.promo_price and self.promo_price >= self.price:
            raise ValidationError({"promo_price": "Le prix promotionnel doit être inférieur au prix initial."})

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)[:120] or "produit"
            slug, i = base, 2
            while Product.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug, i = f"{base}-{i}", i + 1
            self.slug = slug
        image_changed = False
        if self.pk:
            old = Product.objects.filter(pk=self.pk).values_list("image", flat=True).first()
            image_changed = old != self.image.name
        else:
            image_changed = bool(self.image)
        if image_changed and self.image:
            self._build_web_image()
        super().save(*args, **kwargs)

    def _build_web_image(self):
        """Version WEBP optimisée (max 1000 px) — l'original reste intact."""
        self.image.open()
        img = Image.open(self.image)
        img = img.convert("RGB")
        img.thumbnail((1000, 1000), Image.LANCZOS)
        buf = BytesIO()
        img.save(buf, "WEBP", quality=85, method=6)
        name = (self.slug or "produit") + ".webp"
        self.image_web.save(name, ContentFile(buf.getvalue()), save=False)
        self.image.seek(0)

    @property
    def on_promotion(self):
        return bool(self.promo_price) and Promotion.current() is not None

    @property
    def current_price(self):
        return self.promo_price if self.on_promotion else self.price

    def __str__(self):
        return self.name
