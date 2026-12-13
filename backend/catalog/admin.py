from django.contrib import admin

from .models import Category, Product, Promotion, PromotionLine


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "promo_price", "stock", "is_active", "is_featured"]
    list_editable = ["price", "promo_price", "stock", "is_active", "is_featured"]
    list_filter = ["category", "is_active", "is_featured"]
    search_fields = ["name"]


class PromotionLineInline(admin.TabularInline):
    model = PromotionLine
    extra = 0


@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ["title", "start_date", "end_date", "is_active"]
    list_editable = ["is_active"]
    inlines = [PromotionLineInline]
