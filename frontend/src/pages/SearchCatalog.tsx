import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { CarListing } from '../types';
import CarCard from '../components/CarCard';
import { Search, SlidersHorizontal, ArrowLeft, ArrowRight, X } from 'lucide-react';

const SearchCatalog: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Pagination states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filter local states synced from URL params
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [make, setMake] = useState(searchParams.get('make') || '');
  const [model, setModel] = useState(searchParams.get('model') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [priceMin, setPriceMin] = useState(searchParams.get('price_min') || '');
  const [priceMax, setPriceMax] = useState(searchParams.get('price_max') || '');
  const [yearMin, setYearMin] = useState(searchParams.get('year_min') || '');
  const [yearMax, setYearMax] = useState(searchParams.get('year_max') || '');
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || '');
  const [fuelType, setFuelType] = useState(searchParams.get('fuel_type') || '');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      
      if (searchText) params.append('search', searchText);
      if (make) params.append('make', make);
      if (model) params.append('model', model);
      if (location) params.append('location', location);
      if (priceMin) params.append('price_min', priceMin);
      if (priceMax) params.append('price_max', priceMax);
      if (yearMin) params.append('year_min', yearMin);
      if (yearMax) params.append('year_max', yearMax);
      if (transmission) params.append('transmission', transmission);
      if (fuelType) params.append('fuel_type', fuelType);

      const response = await api.get(`/listings/?${params.toString()}`);
      if (response.data && response.data.results) {
        setListings(response.data.results);
        // Page calculations
        const count = response.data.count;
        setTotalPages(Math.ceil(count / 12)); // 12 item PAGE_SIZE default on DRF settings
      } else {
        setListings(response.data);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Failed to load listings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [page, searchParams]);

  const handleApplyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const params: Record<string, string> = {};
    if (searchText) params.search = searchText;
    if (make) params.make = make;
    if (model) params.model = model;
    if (location) params.location = location;
    if (priceMin) params.price_min = priceMin;
    if (priceMax) params.price_max = priceMax;
    if (yearMin) params.year_min = yearMin;
    if (yearMax) params.year_max = yearMax;
    if (transmission) params.transmission = transmission;
    if (fuelType) params.fuel_type = fuelType;
    
    setPage(1); // Reset page on filter apply
    setSearchParams(params);
    setShowMobileFilters(false);
  };

  const handleResetFilters = () => {
    setSearchText('');
    setMake('');
    setModel('');
    setLocation('');
    setPriceMin('');
    setPriceMax('');
    setYearMin('');
    setYearMax('');
    setTransmission('');
    setFuelType('');
    
    setPage(1);
    setSearchParams({});
    setShowMobileFilters(false);
  };

  return (
    <div className="bg-slate-950 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Search Input Container */}
        <form onSubmit={handleApplyFilters} className="relative w-full max-w-3xl mx-auto mb-10">
          <input
            type="text"
            placeholder="Search by title, specs, features, or location..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-12 pr-28 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
          <button
            type="submit"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2 rounded-lg"
          >
            Search
          </button>
        </form>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Side Filters Sidebar */}
          <aside className="hidden lg:block w-72 glass-panel p-6 rounded-2xl border border-slate-800 shadow-glass shrink-0">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-indigo-500" /> Filters
              </h3>
              <button
                onClick={handleResetFilters}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Reset All
              </button>
            </div>
            
            <form onSubmit={handleApplyFilters} className="space-y-6">
              {/* Make Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Make</label>
                <input
                  type="text"
                  placeholder="Toyota, BMW..."
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Model Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Model</label>
                <input
                  type="text"
                  placeholder="Camry, 3 Series..."
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Price Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Year Range */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Year Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min Year"
                    value={yearMin}
                    onChange={(e) => setYearMin(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="number"
                    placeholder="Max Year"
                    value={yearMax}
                    onChange={(e) => setYearMax(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                <input
                  type="text"
                  placeholder="Chicago, Austin..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Transmission */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Any</option>
                  <option value="manual">Manual</option>
                  <option value="automatic">Automatic</option>
                  <option value="cvt">CVT</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Fuel Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Fuel Type</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Any</option>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="electric">Electric</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg transition-colors duration-200"
              >
                Apply Filters
              </button>
            </form>
          </aside>

          {/* Mobile Filter Toggle Button */}
          <div className="lg:hidden w-full flex justify-between items-center mb-6">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-2 bg-slate-900 border border-slate-800 text-slate-350 px-4 py-2.5 rounded-lg text-sm font-semibold hover:text-white"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <button
              onClick={handleResetFilters}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Reset All
            </button>
          </div>

          {/* Right Inventory Listings Grid */}
          <div className="flex-1 w-full">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-card rounded-xl overflow-hidden h-[420px] animate-pulse">
                    <div className="bg-slate-900 aspect-video" />
                    <div className="p-5 space-y-4">
                      <div className="h-6 bg-slate-900/80 rounded w-2/3" />
                      <div className="h-4 bg-slate-900/80 rounded w-full" />
                      <div className="h-4 bg-slate-900/80 rounded w-5/6" />
                      <div className="h-10 bg-slate-900/80 rounded-lg w-full mt-6" />
                    </div>
                  </div>
                ))}
              </div>
            ) : listings.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {listings.map((listing) => (
                    <CarCard key={listing.id} listing={listing} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center space-x-6 mt-12">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="flex items-center gap-1.5 p-2 bg-slate-900 border border-slate-800 hover:border-indigo-600 rounded-lg disabled:opacity-50 disabled:pointer-events-none transition-all duration-200 text-slate-300"
                    >
                      <ArrowLeft className="h-4 w-4" /> Prev
                    </button>
                    <span className="text-slate-450 font-bold">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="flex items-center gap-1.5 p-2 bg-slate-900 border border-slate-800 hover:border-indigo-600 rounded-lg disabled:opacity-50 disabled:pointer-events-none transition-all duration-200 text-slate-300"
                    >
                      Next <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="glass-panel p-16 text-center rounded-2xl border border-slate-800 w-full">
                <p className="text-slate-400 text-lg mb-2">No matching vehicles found.</p>
                <p className="text-slate-500 text-sm mb-6">Try relaxing your search terms or filters.</p>
                <button
                  onClick={handleResetFilters}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-lg shadow-lg"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Slide-in Overlay for Filters */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="w-full max-w-sm bg-slate-900 p-6 overflow-y-auto flex flex-col h-full border-l border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-white font-bold text-lg">Filters</h3>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleApplyFilters} className="space-y-6 flex-grow pb-8">
              {/* Make */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Make</label>
                <input
                  type="text"
                  placeholder="Toyota..."
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              
              {/* Model */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Model</label>
                <input
                  type="text"
                  placeholder="Camry..."
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Price Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              {/* Year */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Year Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min Year"
                    value={yearMin}
                    onChange={(e) => setYearMin(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="number"
                    placeholder="Max Year"
                    value={yearMax}
                    onChange={(e) => setYearMax(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                <input
                  type="text"
                  placeholder="Chicago..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              {/* Transmission */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="">Any</option>
                  <option value="manual">Manual</option>
                  <option value="automatic">Automatic</option>
                  <option value="cvt">CVT</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Fuel Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Fuel Type</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="">Any</option>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="electric">Electric</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg mt-auto"
              >
                Apply Filters
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchCatalog;
