import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CarListing } from '../types';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Save, Upload, X, AlertTriangle } from 'lucide-react';

const CreateListing: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [fetchingListing, setFetchingListing] = useState(isEditMode);
  const [errorMsg, setErrorMsg] = useState('');

  // Form Fields State
  const [title, setTitle] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [price, setPrice] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelType, setFuelType] = useState('petrol');
  const [transmission, setTransmission] = useState('automatic');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');
  const [sellerEmail, setSellerEmail] = useState('');

  // Images state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<{ id: number; image: string }[]>([]);

  // Load listing if editing
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isEditMode) {
      const loadListing = async () => {
        try {
          const response = await api.get<CarListing>(`/listings/${id}/`);
          const listing = response.data;
          
          // Verify permissions: only seller or admin can edit
          if (listing.seller.id !== user.id && !user.is_staff) {
            navigate('/search');
            return;
          }

          setTitle(listing.title);
          setMake(listing.make);
          setModel(listing.model);
          setYear(listing.year);
          setPrice(listing.price);
          setMileage(listing.mileage.toString());
          setFuelType(listing.fuel_type);
          setTransmission(listing.transmission);
          setLocation(listing.location);
          setDescription(listing.description);
          setSellerPhone(listing.seller_phone);
          setSellerEmail(listing.seller_email);
          setExistingImages(listing.images);
        } catch (error) {
          console.error('Failed to load listing for edit:', error);
          setErrorMsg('Failed to load listing info.');
        } finally {
          setFetchingListing(false);
        }
      };
      
      loadListing();
    } else {
      // Default email from user profile if available
      setSellerEmail(user.email);
      if (user.profile?.phone) {
        setSellerPhone(user.profile.phone);
      }
      if (user.profile?.location) {
        setLocation(user.profile.location);
      }
    }
  }, [id, user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...files]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleDeleteExistingImage = async (imgId: number) => {
    if (!window.confirm('Delete this image?')) return;
    // We can simulate or send delete command. For now we filter locally
    setExistingImages(prev => prev.filter(img => img.id !== imgId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      // Construct Multi-part Form Data
      const formData = new FormData();
      formData.append('title', title);
      formData.append('make', make);
      formData.append('model', model);
      formData.append('year', year.toString());
      formData.append('price', price);
      formData.append('mileage', mileage);
      formData.append('fuel_type', fuelType);
      formData.append('transmission', transmission);
      formData.append('location', location);
      formData.append('description', description);
      formData.append('seller_phone', sellerPhone);
      formData.append('seller_email', sellerEmail);

      // Append selected files on create
      if (!isEditMode) {
        selectedFiles.forEach((file) => {
          formData.append('images', file);
        });
      }

      let response;
      if (isEditMode) {
        // Update basic specs details
        response = await api.put(`/listings/${id}/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        // If files are selected during edit mode, upload them in a separate query
        if (selectedFiles.length > 0) {
          const filesData = new FormData();
          selectedFiles.forEach(file => {
            filesData.append('images', file);
          });
          await api.post(`/listings/${id}/upload-images/`, filesData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
      } else {
        response = await api.post('/listings/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      const listingId = response.data.id || id;
      navigate(`/listings/${listingId}`);

    } catch (error: any) {
      console.error('Failed to save listing:', error);
      setErrorMsg(error.response?.data?.detail || 'An error occurred while saving the listing. Please check input values.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingListing) {
    return (
      <div className="bg-slate-950 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen py-10 text-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-semibold mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Go Back
        </button>

        <h1 className="text-3xl font-extrabold text-white mb-2">
          {isEditMode ? 'Modify Listing Specifications' : 'List a Vehicle for Sale'}
        </h1>
        <p className="text-slate-400 mb-10 text-sm sm:text-base">
          Provide complete technical specifications and clear photos to reach buyers quickly.
        </p>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-500/35 text-red-200 rounded-xl flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="text-sm">{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Basic specifications */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-glass space-y-6">
            <h3 className="text-lg font-bold text-white mb-2 border-b border-slate-800 pb-2">
              Vehicle Core Specifications
            </h3>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Listing Title</label>
              <input
                type="text"
                placeholder="e.g. Pristine Tesla Model 3 Long Range (One Owner)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Make */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Make</label>
                <input
                  type="text"
                  placeholder="e.g. Tesla"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Model */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Model</label>
                <input
                  type="text"
                  placeholder="e.g. Model 3"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Year */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Year</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  required
                  min="1900"
                  max={new Date().getFullYear() + 1}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Price */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Price ($)</label>
                <input
                  type="number"
                  placeholder="e.g. 32000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  min="0"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Mileage */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Mileage (miles)</label>
                <input
                  type="number"
                  placeholder="e.g. 18000"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  required
                  min="0"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Los Angeles, CA"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Fuel Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Fuel Type</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="electric">Electric</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Transmission */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                  <option value="cvt">CVT</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Detailed Description</label>
              <textarea
                placeholder="Describe key features, history, condition, and maintenance details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Section 2: Photos Upload */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-glass space-y-6">
            <h3 className="text-lg font-bold text-white mb-2 border-b border-slate-800 pb-2">
              Vehicle Photos
            </h3>

            {/* Existing Images when editing */}
            {isEditMode && existingImages.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  Current Images
                </label>
                <div className="flex flex-wrap gap-4">
                  {existingImages.map(img => (
                    <div key={img.id} className="relative w-28 aspect-video overflow-hidden rounded-lg border border-slate-800">
                      <img src={img.image} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleDeleteExistingImage(img.id)}
                        className="absolute top-1 right-1 p-1 bg-red-650/80 rounded-full text-white hover:bg-red-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Inputs */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Upload New Images
              </label>
              
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-800 rounded-xl cursor-pointer hover:border-indigo-500 bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-200">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="h-8 w-8 text-slate-500 mb-2" />
                    <p className="text-sm text-slate-450 font-semibold">Click to upload files</p>
                    <p className="text-xs text-slate-500 mt-1">Select multiple PNG, JPG, or JPEG images</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Selected Files List */}
              {selectedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-450 uppercase">Files selected for upload ({selectedFiles.length})</p>
                  <div className="flex flex-wrap gap-3">
                    {selectedFiles.map((file, idx) => (
                      <div key={idx} className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-2 gap-2 text-xs">
                        <span className="text-slate-300 max-w-[120px] truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          className="text-slate-500 hover:text-red-400"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Contact details */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-glass space-y-6">
            <h3 className="text-lg font-bold text-white mb-2 border-b border-slate-800 pb-2">
              Seller Contact Information
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. 555-0199"
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. contact@domain.com"
                  value={sellerEmail}
                  onChange={(e) => setSellerEmail(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center gap-2"
            >
              <Save className="h-5 w-5" />
              <span>{loading ? 'Saving Listing...' : isEditMode ? 'Update Listing' : 'Publish Listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateListing;
