import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import CarCard from '../components/CarCard';
import api from '../services/api';
import { CarListing } from '../types';
import { Sparkles, ArrowRight } from 'lucide-react';

const Home: React.FC = () => {
  const [listings, setListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestListings = async () => {
      try {
        const response = await api.get('/listings/?page_size=6');
        // If paginated, DRF returns { results: [...] }
        if (response.data && response.data.results) {
          setListings(response.data.results);
        } else {
          setListings(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch listings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestListings();
  }, []);

  return (
    <div className="bg-slate-950 min-h-screen">
      <Hero />

      {/* Featured Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-indigo-500" />
              <span>Featured Vehicle Additions</span>
            </h2>
            <p className="text-slate-400 mt-2 text-sm sm:text-base">
              The newest and most competitive listings on AutoMarket right now.
            </p>
          </div>
          <Link
            to="/search"
            className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-semibold group transition-all duration-200"
          >
            <span>View Full Inventory</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="glass-card rounded-xl overflow-hidden h-[420px] animate-pulse">
                <div className="bg-slate-900 aspect-video" />
                <div className="p-5 space-y-4">
                  <div className="h-6 bg-slate-900 rounded w-2/3" />
                  <div className="h-4 bg-slate-900 rounded w-full" />
                  <div className="h-4 bg-slate-900 rounded w-5/6" />
                  <div className="h-10 bg-slate-900 rounded-lg w-full mt-6" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map((listing) => (
              <CarCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-12 text-center rounded-2xl border border-slate-800">
            <p className="text-slate-400 text-lg">No listings available at the moment.</p>
            <Link
              to="/create-listing"
              className="mt-4 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-lg shadow-lg"
            >
              Post First Listing
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
