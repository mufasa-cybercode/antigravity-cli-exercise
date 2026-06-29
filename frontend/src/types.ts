export interface Profile {
  phone: string;
  avatar: string | null;
  bio: string;
  location: string;
}

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  profile: Profile;
  is_staff: boolean;
}

export interface CarImage {
  id: number;
  image: string;
  is_primary: boolean;
}

export interface CarListing {
  id: number;
  seller: User;
  title: string;
  make: string;
  model: string;
  year: number;
  price: string; // Decimals are commonly sent as string to avoid floating point issues
  mileage: number;
  fuel_type: 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'other';
  transmission: 'manual' | 'automatic' | 'cvt' | 'other';
  location: string;
  description: string;
  seller_phone: string;
  seller_email: string;
  is_active: boolean;
  images: CarImage[];
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface Favorite {
  id: number;
  listing: CarListing;
  created_at: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
}
