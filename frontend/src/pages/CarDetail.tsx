import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CarListing } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Gauge, Fuel, Info, MapPin, Phone, Mail, 
  Trash2, Edit3, Heart, ArrowLeft, ShieldAlert
} from 'lucide-react';

const CarDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [listing, setListing] = useState<CarListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [showContact, setShowContact] = useState(false);

  useEffect(() => {
    const fetchListingDetail = async () => {
      try {
        const response = await api.get<CarListing>(`/listings/${id}/`);
        setListing(response.data);
        setIsFavorite(response.data.is_favorite);
      } catch (error) {
        console.error('Failed to load listing details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchListingDetail();
  }, [id]);

  const handleFavoriteToggle = async () => {
    if (!user || !listing) {
      navigate('/login');
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${listing.id}/`);
        setIsFavorite(false);
      } else {
        await api.post(`/favorites/${listing.id}/`);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Failed to save to favorites:', error);
    } finally {
      setFavLoading(false);
    }
  };

  const handleDeleteListing = async () => {
    if (!window.confirm('Are you sure you want to delete this listing permanently?')) return;
    try {
      await api.delete(`/listings/${id}/`);
      navigate('/search');
    } catch (error) {
      console.error('Failed to delete listing:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-950 min-h-screen py-16 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="bg-slate-950 min-h-screen py-16 text-center">
        <p className="text-slate-400 text-lg mb-6">Listing not found or has been deactivated.</p>
        <Link to="/search" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg">
          Back to Browse
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === listing.seller.id;
  const isAdmin = user?.is_staff;

  return (
    <div className="bg-slate-950 min-h-screen py-8 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <Link to="/search" className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-semibold mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to Catalog
        </Link>

        {/* Header Metadata */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {listing.year} {listing.make} {listing.model}
            </h1>
            <p className="text-slate-400 text-sm mt-1 sm:text-base">{listing.title}</p>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-3xl sm:text-4xl font-extrabold text-indigo-400">
              ${parseFloat(listing.price).toLocaleString()}
            </span>
            <button
              onClick={handleFavoriteToggle}
              disabled={favLoading}
              className={`p-3 rounded-xl border border-slate-800 backdrop-blur-md transition-all duration-200 ${
                isFavorite 
                  ? 'bg-red-500/10 text-red-500 border-red-500/30' 
                  : 'bg-slate-900/60 text-slate-400 hover:text-red-500 hover:bg-slate-900'
              }`}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Photos Gallery & Description */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Gallery Panel */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 shadow-glass">
              <div className="relative aspect-video w-full overflow-hidden bg-slate-900 rounded-xl mb-4">
                <img
                  src={listing.images[activeImageIdx]?.image || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200'}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Thumbs list */}
              {listing.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {listing.images.map((img, idx) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative w-24 aspect-video overflow-hidden rounded-lg border-2 shrink-0 ${
                        activeImageIdx === idx ? 'border-indigo-500 scale-95' : 'border-slate-800 hover:border-slate-650'
                      } transition-all duration-200`}
                    >
                      <img src={img.image} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description Card */}
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-glass">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Info className="h-5 w-5 text-indigo-500" /> Seller Description
              </h3>
              <p className="text-slate-350 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                {listing.description}
              </p>
            </div>
          </div>

          {/* Right Column: Spec Specifications Card & Seller Contacts */}
          <div className="space-y-8">
            
            {/* Owner Actions (Modify/Delete) if applicable */}
            {(isOwner || isAdmin) && (
              <div className="glass-panel p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 shadow-glass flex gap-4">
                <Link
                  to={`/listings/${id}/edit`}
                  className="flex-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm transition-all duration-200"
                >
                  <Edit3 className="h-4 w-4" /> Edit Listing
                </Link>
                <button
                  onClick={handleDeleteListing}
                  className="flex-1 bg-red-600/25 border border-red-500/30 hover:bg-red-650 text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm transition-all duration-200"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}

            {/* Specs Card */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-glass">
              <h3 className="text-lg font-bold text-white mb-6 pb-2 border-b border-slate-800">
                Specifications
              </h3>
              
              <div className="space-y-4">
                {/* Year */}
                <div className="flex justify-between items-center text-sm py-1">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-indigo-500" /> Year
                  </span>
                  <span className="font-semibold text-white">{listing.year}</span>
                </div>
                
                {/* Mileage */}
                <div className="flex justify-between items-center text-sm py-1">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Gauge className="h-4 w-4 text-indigo-500" /> Mileage
                  </span>
                  <span className="font-semibold text-white">{listing.mileage.toLocaleString()} miles</span>
                </div>

                {/* Fuel Type */}
                <div className="flex justify-between items-center text-sm py-1 capitalize">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Fuel className="h-4 w-4 text-indigo-500" /> Fuel
                  </span>
                  <span className="font-semibold text-white">{listing.fuel_type}</span>
                </div>

                {/* Transmission */}
                <div className="flex justify-between items-center text-sm py-1 capitalize">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Info className="h-4 w-4 text-indigo-500" /> Transmission
                  </span>
                  <span className="font-semibold text-white">{listing.transmission}</span>
                </div>

                {/* Location */}
                <div className="flex justify-between items-center text-sm py-1">
                  <span className="text-slate-400 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-indigo-500" /> Location
                  </span>
                  <span className="font-semibold text-white">{listing.location}</span>
                </div>
              </div>
            </div>

            {/* Seller Contact Info Panel */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 shadow-glass">
              <h3 className="text-lg font-bold text-white mb-4">Seller Contact</h3>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-indigo-900 border border-indigo-700 flex items-center justify-center text-indigo-200 font-bold uppercase">
                  {listing.seller.email[0]}
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">
                    {listing.seller.first_name ? `${listing.seller.first_name} ${listing.seller.last_name}` : listing.seller.username}
                  </h4>
                  <p className="text-slate-400 text-xs">Registered Member</p>
                </div>
              </div>

              {showContact ? (
                <div className="space-y-3.5 pt-2 border-t border-slate-800">
                  <a
                    href={`tel:${listing.seller_phone}`}
                    className="flex items-center gap-3 text-sm text-slate-300 hover:text-indigo-400 transition-colors"
                  >
                    <div className="p-2 bg-slate-900 rounded-lg"><Phone className="h-4 w-4 text-indigo-500" /></div>
                    <span>{listing.seller_phone}</span>
                  </a>
                  <a
                    href={`mailto:${listing.seller_email}`}
                    className="flex items-center gap-3 text-sm text-slate-300 hover:text-indigo-400 transition-colors"
                  >
                    <div className="p-2 bg-slate-900 rounded-lg"><Mail className="h-4 w-4 text-indigo-500" /></div>
                    <span className="break-all">{listing.seller_email}</span>
                  </a>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (user) setShowContact(true);
                    else navigate('/login');
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 text-sm"
                >
                  {user ? 'Reveal Contact Information' : 'Sign in to Contact Seller'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetail;
