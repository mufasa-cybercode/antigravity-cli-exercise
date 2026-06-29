from django.contrib import admin
from .models import CarListing, CarImage, Favorite

class CarImageInline(admin.TabularInline):
    model = CarImage
    extra = 1

class CarListingAdmin(admin.ModelAdmin):
    inlines = [CarImageInline]
    list_display = ('title', 'make', 'model', 'year', 'price', 'seller', 'is_active', 'created_at')
    list_filter = ('make', 'fuel_type', 'transmission', 'is_active')
    search_fields = ('title', 'make', 'model', 'description')
    ordering = ('-created_at',)

admin.site.register(CarListing, CarListingAdmin)
admin.site.register(CarImage)
admin.site.register(Favorite)
