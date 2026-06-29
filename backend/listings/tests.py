from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from decimal import Decimal
import tempfile
from PIL import Image

from .models import CarListing, Favorite, CarImage

User = get_user_model()

class CarListingTests(APITestCase):
    def setUp(self):
        self.seller = User.objects.create_user(email='seller@example.com', password='password123')
        self.buyer = User.objects.create_user(email='buyer@example.com', password='password123')
        
        # Authenticate seller by default
        self.login_url = reverse('token_obtain_pair')
        response = self.client.post(self.login_url, {'email': 'seller@example.com', 'password': 'password123'})
        self.seller_token = response.data['access']
        
        # Authenticate buyer
        response = self.client.post(self.login_url, {'email': 'buyer@example.com', 'password': 'password123'})
        self.buyer_token = response.data['access']
        
        self.listing_data = {
            'title': 'Stunning Toyota Camry',
            'make': 'Toyota',
            'model': 'Camry',
            'year': 2021,
            'price': '25000.00',
            'mileage': 15000,
            'fuel_type': 'hybrid',
            'transmission': 'automatic',
            'location': 'Los Angeles',
            'description': 'Excellent condition, fuel-efficient sedan.',
            'seller_phone': '1234567890',
            'seller_email': 'seller@example.com'
        }
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.seller_token}')

    def test_create_listing(self):
        """Ensure authenticated seller can create a new car listing."""
        url = reverse('listings-list')
        response = self.client.post(url, self.listing_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CarListing.objects.count(), 1)
        self.assertEqual(CarListing.objects.first().seller, self.seller)

    def test_listing_filtering_and_searching(self):
        """Ensure listings can be searched and filtered by various specs."""
        # Create a few listings
        CarListing.objects.create(
            seller=self.seller, title='BMW 3 Series', make='BMW', model='3 Series',
            year=2020, price=Decimal('35000.00'), mileage=20000, fuel_type='petrol',
            transmission='automatic', location='Chicago', seller_phone='123', seller_email='s@e.com'
        )
        CarListing.objects.create(
            seller=self.seller, title='Toyota RAV4', make='Toyota', model='RAV4',
            year=2022, price=Decimal('29000.00'), mileage=8000, fuel_type='hybrid',
            transmission='cvt', location='Chicago', seller_phone='123', seller_email='s@e.com'
        )

        url = reverse('listings-list')
        
        # Test Search (Full-text search logic)
        response = self.client.get(url, {'search': 'Toyota'})
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['make'], 'Toyota')
        
        # Test filtering by make
        response = self.client.get(url, {'make': 'BMW'})
        self.assertEqual(len(response.data['results']), 1)
        
        # Test filtering by price range
        response = self.client.get(url, {'price_min': '30000.00'})
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['make'], 'BMW')

    def test_favorites_workflow(self):
        """Ensure users can save, retrieve, and delete favorite listings."""
        listing = CarListing.objects.create(
            seller=self.seller, title='Audi A4', make='Audi', model='A4',
            year=2019, price=Decimal('22000.00'), mileage=35000, fuel_type='petrol',
            transmission='manual', location='Boston', seller_phone='123', seller_email='s@e.com'
        )

        # Authenticate buyer
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.buyer_token}')
        
        # Favorite the listing
        fav_url = reverse('favorite_toggle', kwargs={'listing_id': listing.id})
        response = self.client.post(fav_url)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Favorite.objects.count(), 1)
        
        # View favorites list
        list_url = reverse('favorites_list')
        response = self.client.get(list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['listing']['make'], 'Audi')

        # Check if is_favorite shows as True on inventory detail view
        detail_url = reverse('listings-detail', kwargs={'pk': listing.id})
        response = self.client.get(detail_url)
        self.assertTrue(response.data['is_favorite'])
        
        # Remove from favorites
        response = self.client.delete(fav_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Favorite.objects.count(), 0)

    def test_listing_modification_permissions(self):
        """Ensure listing modification/deletion is restricted to owner or admin."""
        listing = CarListing.objects.create(
            seller=self.seller, title='Audi A4', make='Audi', model='A4',
            year=2019, price=Decimal('22000.00'), mileage=35000, fuel_type='petrol',
            transmission='manual', location='Boston', seller_phone='123', seller_email='s@e.com'
        )

        detail_url = reverse('listings-detail', kwargs={'pk': listing.id})
        
        # Authenticate as buyer and try to edit listing
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.buyer_token}')
        response = self.client.put(detail_url, {'title': 'Hacked Title'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        
        # Authenticate as seller and successfully edit listing
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.seller_token}')
        response = self.client.patch(detail_url, {'title': 'Updated Title'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(CarListing.objects.get(id=listing.id).title, 'Updated Title')
