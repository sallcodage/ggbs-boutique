import os

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from catalog.views import CategoryViewSet, ProductViewSet, PromotionViewSet, current_promotion, dashboard
from orders.views import OrderViewSet


class LoginView(TokenObtainPairView):
    throttle_scope = "login"


router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")
router.register("promotions", PromotionViewSet, basename="promotion")
router.register("orders", OrderViewSet, basename="order")

admin.site.site_header = "GGBS Boutique — Administration"

urlpatterns = [
    path(os.getenv("DJANGO_ADMIN_URL", "django-admin/").strip("/") + "/", admin.site.urls),
    path("api/auth/login/", LoginView.as_view(), name="login"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="refresh"),
    path("api/promotion/current/", current_promotion),
    path("api/admin/dashboard/", dashboard),
    path("api/", include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
elif not settings.CLOUDINARY_URL:
    # Secours sans Cloudinary : photos servies par Django (non durables sur l'offre gratuite Render)
    urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]
