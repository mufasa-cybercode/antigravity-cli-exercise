from rest_framework import viewsets, permissions, status, decorators, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied

from .models import CarListing, CarImage, Favorite
from .serializers import CarListingSerializer, CarImageSerializer, FavoriteSerializer
from .filters import CarListingFilter

class IsOwnerOrAdminOrReadOnly(permissions.BasePermission):
    """Custom permission to allow only owners or admins to edit/delete object."""
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.seller == request.user or request.user.is_staff

class CarListingViewSet(viewsets.ModelViewSet):
    """ViewSet to handle CRUD operations for CarListings."""
    queryset = CarListing.objects.all()
    serializer_class = CarListingSerializer
    filterset_class = CarListingFilter
    
    def get_permissions(self):
        if self.action in ['create', 'upload_images', 'my_listings']:
            return [permissions.IsAuthenticated()]
        elif self.action in ['update', 'partial_update', 'destroy']:
            return [IsOwnerOrAdminOrReadOnly()]
        elif self.action in ['approve', 'reject', 'pending_listings']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        # Admin requests for pending list get inactive as well
        if self.action in ['pending_listings', 'approve', 'reject']:
            return CarListing.objects.all()
        
        # Owner retrieving their own lists
        if self.action == 'my_listings':
            return CarListing.objects.filter(seller=self.request.user)
            
        # Standard filter returns active only
        return CarListing.objects.filter(is_active=True)

    @decorators.action(detail=True, methods=['post'], url_path='upload-images')
    def upload_images(self, request, pk=None):
        """Allows uploading multiple images to an existing listing."""
        listing = self.get_object()
        if listing.seller != request.user and not request.user.is_staff:
            raise PermissionDenied("You do not have permission to add images to this listing.")
        
        images = request.FILES.getlist('images')
        if not images:
            return Response({"error": "No images uploaded."}, status=status.HTTP_400_BAD_REQUEST)

        has_primary = CarImage.objects.filter(listing=listing, is_primary=True).exists()

        created_images = []
        for idx, img in enumerate(images):
            # If no primary image exists, make the first uploaded one primary
            is_primary = not has_primary and (idx == 0)
            car_image = CarImage.objects.create(listing=listing, image=img, is_primary=is_primary)
            created_images.append(car_image)

        serializer = CarImageSerializer(created_images, many=True)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @decorators.action(detail=False, methods=['get'], url_path='my-listings')
    def my_listings(self, request):
        """Returns listings uploaded by the current authenticated user."""
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @decorators.action(detail=False, methods=['get'], url_path='pending')
    def pending_listings(self, request):
        """Returns all listings (both active and inactive) for moderation review."""
        queryset = CarListing.objects.filter(is_active=False)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @decorators.action(detail=True, methods=['patch'])
    def approve(self, request, pk=None):
        """Admin operation to approve/activate a listing."""
        listing = get_object_or_404(CarListing, pk=pk)
        listing.is_active = True
        listing.save()
        return Response({"status": "listing approved", "is_active": True})

    @decorators.action(detail=True, methods=['patch'])
    def reject(self, request, pk=None):
        """Admin operation to reject/deactivate a listing."""
        listing = get_object_or_404(CarListing, pk=pk)
        listing.is_active = False
        listing.save()
        return Response({"status": "listing rejected", "is_active": False})

class FavoriteListView(generics.ListAPIView):
    """View to list favorites of the current authenticated user."""
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)

class FavoriteToggleView(APIView):
    """View to handle adding and removing a listing to/from favorites."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, listing_id):
        listing = get_object_or_404(CarListing, id=listing_id)
        favorite, created = Favorite.objects.get_or_create(user=request.user, listing=listing)
        if created:
            return Response({"detail": "Listing saved to favorites."}, status=status.HTTP_201_CREATED)
        return Response({"detail": "Listing is already saved."}, status=status.HTTP_200_OK)

    def delete(self, request, listing_id):
        listing = get_object_or_404(CarListing, id=listing_id)
        favorite = Favorite.objects.filter(user=request.user, listing=listing).first()
        if favorite:
            favorite.delete()
            return Response({"detail": "Listing removed from favorites."}, status=status.HTTP_204_NO_CONTENT)
        return Response({"error": "Listing is not in favorites."}, status=status.HTTP_400_BAD_REQUEST)
