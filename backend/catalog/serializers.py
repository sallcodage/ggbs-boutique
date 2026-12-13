from rest_framework import serializers

from .models import Category, Product, Promotion, PromotionLine


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "order", "is_active", "product_count"]
        read_only_fields = ["slug"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    current_price = serializers.IntegerField(read_only=True)
    on_promotion = serializers.BooleanField(read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "subtitle", "description", "category", "category_name", "category_slug",
            "price", "promo_price", "current_price", "on_promotion", "stock", "image", "image_url",
            "is_active", "is_featured", "created_at",
        ]
        read_only_fields = ["slug", "created_at"]
        extra_kwargs = {"image": {"write_only": True, "required": False}}

    def get_image_url(self, obj):
        f = obj.image_web or obj.image
        if not f:
            return None
        req = self.context.get("request")
        return req.build_absolute_uri(f.url) if req else f.url

    def validate(self, attrs):
        price = attrs.get("price", getattr(self.instance, "price", None))
        promo = attrs.get("promo_price", getattr(self.instance, "promo_price", None))
        if promo and price and promo >= price:
            raise serializers.ValidationError({"promo_price": "Doit être inférieur au prix initial."})
        if not self.instance and not attrs.get("image"):
            raise serializers.ValidationError({"image": "Une photo du produit est obligatoire."})
        return attrs


class PromotionLineSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = PromotionLine
        fields = ["id", "category", "category_name", "old_price", "new_price"]


class PromotionSerializer(serializers.ModelSerializer):
    lines = PromotionLineSerializer(many=True, required=False)
    is_running = serializers.BooleanField(read_only=True)

    class Meta:
        model = Promotion
        fields = ["id", "title", "start_date", "end_date", "is_active", "is_running", "lines"]

    def validate(self, attrs):
        s = attrs.get("start_date", getattr(self.instance, "start_date", None))
        e = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if s and e and e < s:
            raise serializers.ValidationError("La date de fin doit suivre la date de début.")
        return attrs

    def _save_lines(self, promo, lines):
        if lines is None:
            return
        promo.lines.all().delete()
        for line in lines:
            PromotionLine.objects.create(promotion=promo, **line)

    def create(self, validated):
        lines = validated.pop("lines", [])
        promo = Promotion.objects.create(**validated)
        self._save_lines(promo, lines)
        return promo

    def update(self, instance, validated):
        lines = validated.pop("lines", None)
        for k, v in validated.items():
            setattr(instance, k, v)
        instance.save()
        self._save_lines(instance, lines)
        return instance
