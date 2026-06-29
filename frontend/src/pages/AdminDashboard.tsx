import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CarListing } from '../types';
import { Shield, Check, X, Eye } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pendingListings, setPendingListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Redirect if not staff
    if (!user || !user.is_staff) {
      navigate('/');
      return;
    }

    const fetchPendingListings = async () => {
      try {
        const response = await api.get('/listings/pending/');
        if (response.data && response.data.results) {
          setPendingListings(response.data.results);
        } else {
          setPendingListings(response.data);
        }
      } catch (error) {
        console.error('Failed to load pending listings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPendingListings();
  }, [user]);

  const handleApprove = async (listingId: number) => {
    try {
      await api.patch(`/listings/${listingId}/approve/`);
      setPendingListings(prev => prev.filter(item => item.id !== listingId));
    } catch (error) {
      console.error('Approval failed:', error);
    }
  };

  const handleReject = async (listingId: number) => {
    try {
      await api.patch(`/listings/${listingId}/reject/`);
      setPendingListings(prev => prev.filter(item => item.id !== listingId));
    } catch (error) {
      console.error('Rejection failed:', error);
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
        
        <div className="mb-10 flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/25 text-amber-500 rounded-xl">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">Content Moderation Queue</h1>
            <p className="text-slate-400 mt-1 text-sm">Approve or reject pending and reported car listings.</p>
          </div>
        </div>

        {pendingListings.length > 0 ? (
          <div className="glass-panel rounded-2xl border border-slate-800 shadow-glass overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-900/60 text-slate-400 font-bold text-xs uppercase tracking-wider">
                  <th className="p-4 sm:p-5">Listing Details</th>
                  <th className="p-4 sm:p-5">Seller</th>
                  <th className="p-4 sm:p-5">Price</th>
                  <th className="p-4 sm:p-5 text-right">Moderator Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-sm">
                {pendingListings.map((listing) => (
                  <tr key={listing.id} className="hover:bg-slate-900/25 transition-colors">
                    {/* Details Column */}
                    <td className="p-4 sm:p-5">
                      <div className="flex items-center gap-4">
                        <div className="w-16 sm:w-20 aspect-video rounded overflow-hidden bg-slate-900 shrink-0 border border-slate-800">
                          <img
                            src={listing.images[0]?.image || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=200'}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-base leading-tight">
                            {listing.year} {listing.make} {listing.model}
                          </h4>
                          <span className="text-slate-500 text-xs mt-1 block truncate max-w-[200px] sm:max-w-[320px]">
                            {listing.title}
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    {/* Seller Column */}
                    <td className="p-4 sm:p-5 font-semibold text-slate-300">
                      {listing.seller_email}
                    </td>

                    {/* Price Column */}
                    <td className="p-4 sm:p-5 font-bold text-indigo-400">
                      ${parseFloat(listing.price).toLocaleString()}
                    </td>

                    {/* Actions Column */}
                    <td className="p-4 sm:p-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/listings/${listing.id}`}
                          className="p-2 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition-colors"
                          title="View Specifications Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        
                        <button
                          onClick={() => handleApprove(listing.id)}
                          className="p-2 bg-green-950/40 border border-green-500/20 hover:bg-green-600 rounded-lg text-green-400 hover:text-white transition-colors"
                          title="Approve & Publish"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        
                        <button
                          onClick={() => handleReject(listing.id)}
                          className="p-2 bg-red-950/40 border border-red-500/20 hover:bg-red-650 rounded-lg text-red-400 hover:text-white transition-colors"
                          title="Deactivate & Reject"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="glass-panel p-16 text-center rounded-2xl border border-slate-800 max-w-2xl mx-auto">
            <h3 className="text-white font-bold text-lg mb-2">Queue is Empty</h3>
            <p className="text-slate-405 text-sm">
              All active vehicle listings have been reviewed and approved.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
