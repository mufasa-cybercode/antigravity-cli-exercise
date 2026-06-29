import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Gauge, ShieldCheck } from 'lucide-react';
import { CarListing } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CarCardProps {
  listing: CarListing;
  onFavoriteToggle?: (listingId: number, isFavoriteNow: boolean) => void;
}

const CarCard: React.FC<CarCardProps> = ({ listing, onFavoriteToggle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(listing.is_favorite);
  const [favLoading, setFavLoading] = useState(false);

  // Return primary image url or local mock car picture fallback
  const getPrimaryImage = () => {
    const primary = listing.images.find(img => img.is_primary);
    if (primary) return primary.image;
    if (listing.images.length > 0) return listing.images[0].image;
    // Premium placeholder
    return 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800';
  };

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      navigate('/login');
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${listing.id}/`);
        setIsFavorite(false);
        if (onFavoriteToggle) onFavoriteToggle(listing.id, false);
      } else {
        await api.post(`/favorites/${listing.id}/`);
        setIsFavorite(true);
        if (onFavoriteToggle) onFavoriteToggle(listing.id, true);
      }
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-xl overflow-hidden shadow-glass group flex flex-col h-full">
      {/* Listing Photo & Favorite Overlay */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={getPrimaryImage()}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="bg-indigo-600/90 text-white backdrop-blur-sm text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
            {listing.year}
          </span>
          {listing.seller.is_staff && (
            <span className="bg-amber-500/90 text-slate-950 backdrop-blur-sm text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-0.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Certified
            </span>
          )}
        </div>

        {/* Favorite Icon */}
        <button
          onClick={handleFavoriteClick}
          disabled={favLoading}
          className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/80 hover:bg-slate-900/90 border border-slate-800 text-slate-200 hover:text-red-500 hover:scale-110 transition-all duration-200"
        >
          <Heart
            className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-300'}`}
          />
        </button>
      </div>

      {/* Card Metadata */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-white group-hover:text-indigo-400 transition-colors duration-200 truncate pr-2">
            {listing.make} {listing.model}
          </h3>
          <span className="text-xl font-extrabold text-indigo-400 whitespace-nowrap">
            ${parseFloat(listing.price).toLocaleString()}
          </span>
        </div>
        
        <p className="text-slate-400 text-sm mb-4 line-clamp-2 min-h-[40px]">
          {listing.description}
        </p>

        {/* Dynamic Spec Tags Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 mt-auto border-t border-slate-800 pt-4">
          <div className="flex items-center gap-1.5">
            <Gauge className="h-4 w-4 text-indigo-500" />
            <span>{listing.mileage.toLocaleString()} mi</span>
          </div>
          <div className="flex items-center gap-1.5 capitalize">
            <MapPin className="h-4 w-4 text-indigo-500 truncate" />
            <span className="truncate">{listing.location}</span>
          </div>
          <div className="bg-slate-900/60 rounded px-2.5 py-1 text-center font-medium capitalize truncate">
            {listing.transmission}
          </div>
          <div className="bg-slate-900/60 rounded px-2.5 py-1 text-center font-medium capitalize truncate">
            {listing.fuel_type}
          </div>
        </div>

        {/* Action Button */}
        <Link
          to={`/listings/${listing.id}`}
          className="mt-4 block w-full text-center bg-slate-800 hover:bg-indigo-600 text-white font-semibold text-sm py-2.5 rounded-lg transition-all duration-200"
        >
          View Specifications
        </Link>
      </div>
    </div>
  );
};

export default CarCard;
