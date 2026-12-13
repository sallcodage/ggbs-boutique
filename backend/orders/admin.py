from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["product", "product_name", "unit_price", "quantity"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["reference", "customer_name", "phone", "total", "status", "created_at"]
    list_filter = ["status"]
    search_fields = ["reference", "customer_name", "phone"]
    readonly_fields = ["reference", "total"]
    inlines = [OrderItemInline]
