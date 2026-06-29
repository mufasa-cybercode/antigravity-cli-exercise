from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CarListingViewSet, FavoriteListView, FavoriteToggleView

router = DefaultRouter()
router.register('listings', CarListingViewSet, basename='listings')

urlpatterns = [
    path('', include(router.urls)),
    path('favorites/', FavoriteListView.as_view(), name='favorites_list'),
    path('favorites/<int:listing_id>/', FavoriteToggleView.as_view(), name='favorite_toggle'),
]
