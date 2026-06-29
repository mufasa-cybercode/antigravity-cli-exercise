import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Heart, PlusCircle, LogOut, User as UserIcon, Shield } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b border-slate-800 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-indigo-400 font-extrabold text-2xl tracking-tight">
            <Car className="h-8 w-8 text-indigo-500 animate-pulse" />
            <span className="text-white">Auto</span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">Market</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/search" className="text-slate-300 hover:text-white transition-colors duration-200">
              Browse Cars
            </Link>
            {user && (
              <>
                <Link to="/favorites" className="flex items-center space-x-1 text-slate-300 hover:text-white transition-colors duration-200">
                  <Heart className="h-4 w-4 text-red-500 fill-current" />
                  <span>Favorites</span>
                </Link>
                <Link to="/create-listing" className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300 transition-colors duration-200">
                  <PlusCircle className="h-4 w-4" />
                  <span>Sell Car</span>
                </Link>
                {user.is_staff && (
                  <Link to="/admin" className="flex items-center space-x-1 text-amber-400 hover:text-amber-300 transition-colors duration-200">
                    <Shield className="h-4 w-4" />
                    <span>Moderation</span>
                  </Link>
                )}
              </>
            )}
          </div>

          {/* User Auth Buttons */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors duration-200">
                  <div className="w-8 h-8 rounded-full bg-indigo-900 border border-indigo-700 flex items-center justify-center text-indigo-200 font-bold uppercase">
                    {user.email[0]}
                  </div>
                  <span className="hidden sm:inline font-medium text-sm">{user.username || user.email}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-900 transition-all duration-200"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-slate-300 hover:text-white font-medium text-sm px-3 py-2 rounded-lg hover:bg-slate-900 transition-all duration-200">
                  Sign In
                </Link>
                <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
