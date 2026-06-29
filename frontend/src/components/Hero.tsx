import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Compass, Shield, Zap } from 'lucide-react';

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const [make, setMake] = useState('');
  const [priceMax, setPriceMax] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (make) params.append('make', make);
    if (priceMax) params.append('price_max', priceMax);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="relative overflow-hidden bg-slate-950 py-20 lg:py-32">
      {/* Background Decorative Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[90px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Tagline */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-6">
            <Zap className="h-3.5 w-3.5" /> Next-Gen Auto Trading
          </span>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-none mb-6">
            Find Your Perfect{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-500">
              Drive
            </span>
          </h1>

          <p className="text-slate-400 text-lg sm:text-xl mb-10 leading-relaxed">
            Discover thousands of premium cars, connect instantly with private sellers or certified dealers, and save your favorites in one click.
          </p>
        </div>

        {/* Quick Search Form Container */}
        <form
          onSubmit={handleSearchSubmit}
          className="max-w-4xl mx-auto glass-panel p-4 sm:p-6 rounded-2xl border border-slate-800 shadow-glass flex flex-col md:flex-row gap-4"
        >
          {/* Make Filter */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Vehicle Make
            </label>
            <input
              type="text"
              placeholder="e.g. Tesla, BMW, Toyota"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
            />
          </div>

          {/* Max Price Filter */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Maximum Budget ($)
            </label>
            <select
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
            >
              <option value="">Any Price</option>
              <option value="15000">Under $15,000</option>
              <option value="25000">Under $25,000</option>
              <option value="40000">Under $40,000</option>
              <option value="60000">Under $60,000</option>
              <option value="100000">Under $100,000</option>
            </select>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end items-end">
            <button
              type="submit"
              className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Search className="h-5 w-5" />
              <span>Explore Marketplace</span>
            </button>
          </div>
        </form>

        {/* Brand Features Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mt-20 text-center">
          <div className="p-4 flex flex-col items-center">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-xl mb-3">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-white font-bold text-base mb-1">Explore Inventory</h3>
            <p className="text-slate-400 text-sm">Filter exact parameters to match your style.</p>
          </div>
          
          <div className="p-4 flex flex-col items-center">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-xl mb-3">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-white font-bold text-base mb-1">Secure Transactions</h3>
            <p className="text-slate-400 text-sm">Direct, vetted seller and buyer communication.</p>
          </div>

          <div className="p-4 flex flex-col items-center">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-xl mb-3">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-white font-bold text-base mb-1">Full-Text Searching</h3>
            <p className="text-slate-400 text-sm">Match title, description, or vehicle tags.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
