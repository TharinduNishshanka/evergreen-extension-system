import React, { useState } from 'react';
import API from '../api/axios';
import { UserPlus, CheckCircle2, AlertCircle, ArrowLeft, Phone, MapPin, Calendar, User, Layers, Scale, Route } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AddCustomerPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    address: '',
    estate_size: '',
    monthly_harvest_kg: '',
    leaf_route: '',
    supply_start_date: new Date().toISOString().split('T')[0]
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Farmer / Estate name is required.';
    
    if (!formData.phone_number.trim()) {
      errs.phone_number = 'Phone number is required.';
    } else {
      const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
      if (!phoneRegex.test(formData.phone_number.trim())) {
        errs.phone_number = 'Invalid phone number format (e.g. +94-77-1234567).';
      }
    }

    if (!formData.address.trim()) errs.address = 'Estate / Farm address is required.';
    if (!formData.estate_size.trim()) errs.estate_size = 'Estate land size (e.g. 2.5 Acres) is required.';
    if (!formData.monthly_harvest_kg || isNaN(parseFloat(formData.monthly_harvest_kg))) {
      errs.monthly_harvest_kg = 'Monthly tea plucking quantity (kg) is required.';
    }
    if (!formData.leaf_route.trim()) errs.leaf_route = 'Tea Leaf Plucking Line / Route (dalu margaya) is required.';
    if (!formData.supply_start_date) errs.supply_start_date = 'Tea supply start date is required.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    try {
      setLoading(true);
      const res = await API.post('/customers', formData);
      const newCustomer = res.data.customer;
      navigate(`/customers/${newCustomer.id}`);
    } catch (err) {
      setServerError(err.response?.data?.error || 'Failed to add new tea farmer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back button & title */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate('/customers')}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2">
            <UserPlus className="w-6 h-6 text-evergreen-400" />
            <span>Add New Tea Smallholder / Farmer</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Register a tea estate owner, plucking line, and green leaf production
          </p>
        </div>
      </div>

      {serverError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center space-x-2 animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Form Container */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
              <User className="w-3.5 h-3.5 text-evergreen-400" />
              <span>Farmer / Tea Estate Name *</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Green Hill Smallholding (Sunil Jayasinghe)"
              className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                errors.name ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
              }`}
            />
            {errors.name && <p className="text-xs text-red-400 mt-1.5">{errors.name}</p>}
          </div>

          {/* Phone Number & Plucking Route / Line */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-evergreen-400" />
                <span>Contact Phone Number *</span>
              </label>
              <input
                type="text"
                value={formData.phone_number}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                placeholder="e.g. +94-77-1234567"
                className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                  errors.phone_number ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
                }`}
              />
              {errors.phone_number && <p className="text-xs text-red-400 mt-1.5">{errors.phone_number}</p>}
            </div>

            {/* Tea Leaf Plucking Line / Route (dalu margaya) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
                <Route className="w-3.5 h-3.5 text-amber-400" />
                <span>Tea Leaf Plucking Line / Route (දළු මාර්ගය) *</span>
              </label>
              <input
                type="text"
                value={formData.leaf_route}
                onChange={(e) => setFormData({ ...formData, leaf_route: e.target.value })}
                placeholder="e.g. Route 01 - Upper Division Line"
                className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                  errors.leaf_route ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
                }`}
              />
              {errors.leaf_route && <p className="text-xs text-red-400 mt-1.5">{errors.leaf_route}</p>}
            </div>
          </div>

          {/* Grid for Estate Size & Monthly Harvest */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Estate Size */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-evergreen-400" />
                <span>Tea Estate Land Size *</span>
              </label>
              <input
                type="text"
                value={formData.estate_size}
                onChange={(e) => setFormData({ ...formData, estate_size: e.target.value })}
                placeholder="e.g. 2.5 Acres / 1 Hectare"
                className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                  errors.estate_size ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
                }`}
              />
              {errors.estate_size && <p className="text-xs text-red-400 mt-1.5">{errors.estate_size}</p>}
            </div>

            {/* Monthly Harvest kg */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
                <Scale className="w-3.5 h-3.5 text-evergreen-400" />
                <span>Monthly Harvest (kg/month) *</span>
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.monthly_harvest_kg}
                onChange={(e) => setFormData({ ...formData, monthly_harvest_kg: e.target.value })}
                placeholder="e.g. 650"
                className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                  errors.monthly_harvest_kg ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
                }`}
              />
              {errors.monthly_harvest_kg && <p className="text-xs text-red-400 mt-1.5">{errors.monthly_harvest_kg}</p>}
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-evergreen-400" />
              <span>Estate Location Address *</span>
            </label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              rows="3"
              placeholder="e.g. No. 45, Upper Division, Nuwara Eliya Plantation Zone"
              className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                errors.address ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
              }`}
            />
            {errors.address && <p className="text-xs text-red-400 mt-1.5">{errors.address}</p>}
          </div>

          {/* Supply Start Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-evergreen-400" />
              <span>Tea Supply Delivery Start Date *</span>
            </label>
            <input
              type="date"
              value={formData.supply_start_date}
              onChange={(e) => setFormData({ ...formData, supply_start_date: e.target.value })}
              className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                errors.supply_start_date ? 'border-red-500 focus:ring-1 focus:ring-red-500' : 'border-slate-700 focus:border-evergreen-500 focus:ring-2 focus:ring-evergreen-500/20'
              }`}
            />
            {errors.supply_start_date && <p className="text-xs text-red-400 mt-1.5">{errors.supply_start_date}</p>}
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/customers')}
              className="px-5 py-3 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-evergreen-600 to-evergreen-500 hover:from-evergreen-500 hover:to-evergreen-400 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-lg shadow-evergreen-900/40 flex items-center space-x-2 text-sm transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-block animate-spin border-2 border-slate-950 border-t-transparent rounded-full w-4 h-4" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Register Tea Farmer</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
