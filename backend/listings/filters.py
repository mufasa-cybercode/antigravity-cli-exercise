from django_filters import rest_framework as filters
from django.db.models import Q
from .models import CarListing

class CarListingFilter(filters.FilterSet):
    make = filters.CharFilter(field_name='make', lookup_expr='icontains')
    model = filters.CharFilter(field_name='model', lookup_expr='icontains')
    location = filters.CharFilter(field_name='location', lookup_expr='icontains')
    
    # Ranges
    price_min = filters.NumberFilter(field_name='price', lookup_expr='gte')
    price_max = filters.NumberFilter(field_name='price', lookup_expr='lte')
    
    year_min = filters.NumberFilter(field_name='year', lookup_expr='gte')
    year_max = filters.NumberFilter(field_name='year', lookup_expr='lte')
    
    mileage_min = filters.NumberFilter(field_name='mileage', lookup_expr='gte')
    mileage_max = filters.NumberFilter(field_name='mileage', lookup_expr='lte')
    
    # Choices
    fuel_type = filters.ChoiceFilter(choices=CarListing.FUEL_CHOICES)
    transmission = filters.ChoiceFilter(choices=CarListing.TRANSMISSION_CHOICES)
    
    # Custom Full Text/Search filter
    search = filters.CharFilter(method='filter_by_search')

    class Meta:
        model = CarListing
        fields = [
            'make', 'model', 'year', 'price', 'mileage', 
            'fuel_type', 'transmission', 'location'
        ]

    def filter_by_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(title__icontains=value) |
            Q(description__icontains=value) |
            Q(make__icontains=value) |
            Q(model__icontains=value) |
            Q(location__icontains=value)
        )
