from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import CarListing, CarImage, Favorite
from users.serializers import UserSerializer

User = get_user_model()

class CarImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarImage
        fields = ('id', 'image', 'is_primary')

class CarListingSerializer(serializers.ModelSerializer):
    images = CarImageSerializer(many=True, read_only=True)
    seller = UserSerializer(read_only=True)
    is_favorite = serializers.SerializerMethodField()

    class Meta:
        model = CarListing
        fields = (
            'id', 'seller', 'title', 'make', 'model', 'year', 
            'price', 'mileage', 'fuel_type', 'transmission', 
            'location', 'description', 'seller_phone', 'seller_email', 
            'is_active', 'images', 'is_favorite', 'created_at', 'updated_at'
        )
        read_only_fields = ('seller', 'is_active', 'created_at', 'updated_at')

    def get_is_favorite(self, obj):
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            return Favorite.objects.filter(user=request.user, listing=obj).exists()
        return False

    def create(self, validated_data):
        # Retrieve context request to access FILES uploaded during listing creation
        request = self.context.get('request')
        # Seller is set to current authenticated user
        validated_data['seller'] = request.user
        listing = CarListing.objects.create(**validated_data)
        
        if request and request.FILES:
            images = request.FILES.getlist('images')
            for idx, img in enumerate(images):
                CarImage.objects.create(listing=listing, image=img, is_primary=(idx == 0))
                
        return listing

class FavoriteSerializer(serializers.ModelSerializer):
    listing = CarListingSerializer(read_only=True)
    listing_id = serializers.PrimaryKeyRelatedField(
        queryset=CarListing.objects.filter(is_active=True),
        source='listing',
        write_only=True
    )

    class Meta:
        model = Favorite
        fields = ('id', 'listing', 'listing_id', 'created_at')

    def create(self, validated_data):
        user = self.context['request'].user
        listing = validated_data['listing']
        
        favorite, created = Favorite.objects.get_or_create(user=user, listing=listing)
        return favorite
