from rest_framework import mixins, permissions, status, viewsets
from rest_framework.response import Response

from .models import Order
from .serializers import OrderCreateSerializer, OrderSerializer


class OrderViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                   mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Création publique ; lecture et changement de statut réservés à l'administration."""

    queryset = Order.objects.prefetch_related("items")
    filterset_fields = ["status"]
    search_fields = ["reference", "customer_name", "phone"]
    ordering_fields = ["created_at", "total"]
    pagination_class = None
    http_method_names = ["get", "post", "patch"]

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get_throttles(self):
        self.throttle_scope = "orders" if self.action == "create" else None
        return super().get_throttles() if self.action == "create" else []

    def get_serializer_class(self):
        return OrderCreateSerializer if self.action == "create" else OrderSerializer

    def create(self, request, *args, **kwargs):
        s = OrderCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        order = s.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
