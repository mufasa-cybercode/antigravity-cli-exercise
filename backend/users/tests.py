from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()

class UserAuthTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('auth_register')
        self.login_url = reverse('token_obtain_pair')
        self.profile_url = reverse('user_profile')
        self.reset_url = reverse('password_reset')
        
        self.user_data = {
            'email': 'testuser@example.com',
            'password': 'testpassword123',
            'first_name': 'Test',
            'last_name': 'User',
            'phone': '1234567890',
            'location': 'New York'
        }

    def test_user_registration(self):
        """Ensure we can register a new user account with profile."""
        response = self.client.post(self.register_url, self.user_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(User.objects.count(), 1)
        
        user = User.objects.get(email=self.user_data['email'])
        self.assertEqual(user.first_name, 'Test')
        self.assertEqual(user.profile.phone, '1234567890')
        self.assertEqual(user.profile.location, 'New York')

    def test_user_login(self):
        """Ensure we can login and receive JWT tokens."""
        # Create user
        User.objects.create_user(
            email=self.user_data['email'],
            password=self.user_data['password']
        )
        
        # Authenticate
        login_data = {
            'email': self.user_data['email'],
            'password': self.user_data['password']
        }
        response = self.client.post(self.login_url, login_data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_get_and_update_profile(self):
        """Ensure authenticated user can retrieve and update their profile."""
        user = User.objects.create_user(
            email=self.user_data['email'],
            password=self.user_data['password'],
            first_name='Original'
        )
        
        # Log in to get JWT token
        response = self.client.post(self.login_url, {
            'email': self.user_data['email'],
            'password': self.user_data['password']
        })
        token = response.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Get profile
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['first_name'], 'Original')
        
        # Update profile
        update_data = {
            'first_name': 'UpdatedName',
            'profile': {
                'phone': '9999999999',
                'bio': 'My custom bio here'
            }
        }
        response = self.client.put(self.profile_url, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['first_name'], 'UpdatedName')
        self.assertEqual(response.data['profile']['phone'], '9999999999')
        self.assertEqual(response.data['profile']['bio'], 'My custom bio here')

    def test_password_reset_request(self):
        """Ensure password reset request responds appropriately for valid email."""
        User.objects.create_user(
            email=self.user_data['email'],
            password=self.user_data['password']
        )
        
        response = self.client.post(self.reset_url, {'email': self.user_data['email']})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('detail', response.data)
