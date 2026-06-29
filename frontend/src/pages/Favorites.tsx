import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Favorite } from '../types';
import CarCard from '../components/CarCard';
import { useAuth } from '../context/AuthContext';
import { Heart, Compass } from 'lucide-react';

const Favorites: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchFavorites = async () => {
      try {
        const response = await api.get('/favorites/');
        if (response.data && response.data.results) {
          setFavorites(response.data.results);
        } else {
          setFavorites(response.data);
        }
      } catch (error) {
        console.error('Failed to load favorites:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user]);

  const handleFavoriteToggle = (listingId: number, isFavoriteNow: boolean) => {
    // If it was removed from favorites, filter it out from the grid view immediately
    if (!isFavoriteNow) {
      setFavorites(prev => prev.filter(fav => fav.listing.id !== listingId));
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-950 min-h-screen py-16 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen py-12 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
            <Heart className="h-7 w-7 text-red-500 fill-red-500" />
            <span>My Favorite Cars</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm sm:text-base">
            Keep track of vehicles you saved for quick retrieval and comparison.
          </p>
        </div>

        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {favorites.map((fav) => (
              <CarCard
                key={fav.id}
                listing={fav.listing}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-16 text-center rounded-2xl border border-slate-800 max-w-2xl mx-auto">
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-2xl w-fit mx-auto mb-4">
              <Heart className="h-8 w-8 text-red-550 fill-current" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">No Saved Listings</h3>
            <p className="text-slate-405 text-sm mb-8">
              Explore the inventory catalogs and click the heart icon on any listing to save them here.
            </p>
            <Link
              to="/search"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 inline-flex items-center gap-2"
            >
              <Compass className="h-4 w-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
