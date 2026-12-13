from django.db import transaction
from django.db.models import F
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.IntegerField(read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "unit_price", "quantity", "subtotal"]


class OrderItemInput(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_active=True))
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class OrderCreateSerializer(serializers.ModelSerializer):
    """Les prix sont recalculés côté serveur : le client n'envoie que produits + quantités."""

    items = OrderItemInput(many=True, write_only=True)

    class Meta:
        model = Order
        fields = ["customer_name", "phone", "address", "note", "items"]

    def validate_customer_name(self, v):
        v = v.strip()
        if len(v) < 2:
            raise serializers.ValidationError("Nom trop court.")
        return v

    def validate_address(self, v):
        v = v.strip()
        if len(v) < 4:
            raise serializers.ValidationError("Adresse trop courte.")
        return v

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Le panier est vide.")
        merged = {}
        for it in items:
            merged[it["product"].pk] = merged.get(it["product"].pk, 0) + it["quantity"]
        return merged

    @transaction.atomic
    def create(self, validated):
        items = validated.pop("items")
        products = {p.pk: p for p in Product.objects.select_for_update().filter(pk__in=items)}
        errors = [f"Stock insuffisant pour {p.name} (reste {p.stock})." for pk, p in products.items() if p.stock < items[pk]]
        if errors:
            raise serializers.ValidationError({"items": errors})
        order = Order.objects.create(**validated)
        total = 0
        for pk, qty in items.items():
            p = products[pk]
            price = p.current_price
            OrderItem.objects.create(order=order, product=p, product_name=p.name, unit_price=price, quantity=qty)
            Product.objects.filter(pk=pk).update(stock=F("stock") - qty)  # réservation du stock
            total += price * qty
        order.total = total
        order.save(update_fields=["total"])
        return order


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = ["id", "reference", "customer_name", "phone", "address", "note", "total",
                  "status", "status_label", "items", "created_at"]
        read_only_fields = ["reference", "customer_name", "phone", "address", "note", "total", "items", "created_at"]

    @transaction.atomic
    def update(self, instance, validated):
        new_status = validated.get("status", instance.status)
        old_status = instance.status
        cancelled = Order.Status.CANCELLED
        # Restitue / re-réserve le stock lors d'une (dé)annulation
        if new_status != old_status and cancelled in (new_status, old_status):
            sign = 1 if new_status == cancelled else -1
            for it in instance.items.select_related("product"):
                if it.product:
                    Product.objects.filter(pk=it.product_id).update(stock=F("stock") + sign * it.quantity)
        return super().update(instance, validated)
