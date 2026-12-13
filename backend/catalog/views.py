from django.db.models import Count, ProtectedError, Q, Sum
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from orders.models import Order

from .models import Category, Product, Promotion
from .serializers import CategorySerializer, ProductSerializer, PromotionSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.method in permissions.SAFE_METHODS or bool(request.user and request.user.is_staff)


def is_admin(request):
    return bool(request.user and request.user.is_staff)


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        qs = Category.objects.annotate(product_count=Count("products", filter=Q(products__is_active=True)))
        return qs if is_admin(self.request) else qs.filter(is_active=True)

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response({"detail": "Des produits utilisent cette catégorie : réaffectez-les d'abord."},
                            status=status.HTTP_400_BAD_REQUEST)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    lookup_field = "slug"
    filterset_fields = {"category__slug": ["exact"], "is_featured": ["exact"], "is_active": ["exact"]}
    search_fields = ["name", "subtitle", "description", "category__name"]
    ordering_fields = ["price", "created_at", "name", "stock"]
    pagination_class = None

    def get_queryset(self):
        qs = Product.objects.select_related("category")
        if not is_admin(self.request):
            qs = qs.filter(is_active=True, category__is_active=True)
        return qs


class PromotionViewSet(viewsets.ModelViewSet):
    serializer_class = PromotionSerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = None

    def get_queryset(self):
        qs = Promotion.objects.prefetch_related("lines__category")
        return qs if is_admin(self.request) else qs.filter(is_active=True)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def current_promotion(request):
    promo = Promotion.current()
    return Response(PromotionSerializer(promo).data if promo else None)


@api_view(["GET"])
@permission_classes([permissions.IsAdminUser])
def dashboard(request):
    products = Product.objects.all()
    valid_orders = Order.objects.exclude(status=Order.Status.CANCELLED)
    return Response({
        "total_products": products.count(),
        "active_products": products.filter(is_active=True).count(),
        "available_products": products.filter(is_active=True, stock__gt=0).count(),
        "out_of_stock": products.filter(stock=0).count(),
        "total_orders": Order.objects.count(),
        "new_orders": Order.objects.filter(status=Order.Status.NEW).count(),
        "revenue": valid_orders.aggregate(s=Sum("total"))["s"] or 0,
        "delivered_revenue": valid_orders.filter(status=Order.Status.DELIVERED).aggregate(s=Sum("total"))["s"] or 0,
    })
