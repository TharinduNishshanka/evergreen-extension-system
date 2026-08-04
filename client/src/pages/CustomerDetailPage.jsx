import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { ArrowLeft, Phone, MapPin, Calendar, Clock, Trash2, Leaf, Layers, Scale, Route } from 'lucide-react';

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/customers/${id}`);
      setCustomer(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load tea farmer profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this tea farmer record?')) {
      try {
        await API.delete(`/customers/${id}`);
        navigate('/customers');
      } catch (err) {
        alert('Failed to delete customer.');
      }
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500">
        Loading tea farmer profile...
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error || 'Customer record not found.'}
        </div>
        <button
          onClick={() => navigate('/customers')}
          className="text-xs font-semibold text-evergreen-400 hover:underline inline-flex items-center space-x-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Directory</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/customers')}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors inline-flex items-center space-x-2 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </button>

        <button
          onClick={handleDelete}
          className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20 transition-colors inline-flex items-center space-x-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete Farmer</span>
        </button>
      </div>

      {/* Detail Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex items-start justify-between border-b border-slate-800 pb-6">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-evergreen-500/10 text-evergreen-400 flex items-center justify-center border border-evergreen-500/20 text-2xl font-bold">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{customer.name}</h2>
              <span className="mt-1 inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                <Leaf className="w-3 h-3 text-evergreen-400" />
                <span>Tea Smallholder / Estate</span>
              </span>
            </div>
          </div>
        </div>

        {/* Information Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Tea Leaf Plucking Line / Route (dalu margaya) */}
          <div className="sm:col-span-2 space-y-1.5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center space-x-2 text-xs font-semibold text-amber-300">
              <Route className="w-4 h-4 text-amber-400" />
              <span>Tea Leaf Line / Route (දළු මාර්ගය)</span>
            </div>
            <p className="text-lg font-extrabold text-amber-200 pl-6">{customer.leaf_route || 'Default Route Line'}</p>
          </div>

          {/* Estate Size */}
          <div className="space-y-1.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
              <Layers className="w-4 h-4 text-evergreen-400" />
              <span>Tea Estate Land Size</span>
            </div>
            <p className="text-base font-bold text-slate-100 pl-6">{customer.estate_size}</p>
          </div>

          {/* Monthly Harvest kg */}
          <div className="space-y-1.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
              <Scale className="w-4 h-4 text-emerald-400" />
              <span>Est. Monthly Tea Leaf Harvest</span>
            </div>
            <p className="text-base font-bold text-emerald-400 pl-6">{customer.monthly_harvest_kg} kg/month</p>
          </div>

          <div className="space-y-1.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
              <Phone className="w-4 h-4 text-evergreen-400" />
              <span>Contact Phone Number</span>
            </div>
            <p className="text-base font-bold text-slate-100 pl-6">{customer.phone_number}</p>
          </div>

          <div className="space-y-1.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
              <Calendar className="w-4 h-4 text-evergreen-400" />
              <span>Tea Delivery Start Date</span>
            </div>
            <p className="text-base font-bold text-evergreen-400 pl-6">{customer.supply_start_date}</p>
          </div>

          <div className="sm:col-span-2 space-y-1.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
              <MapPin className="w-4 h-4 text-evergreen-400" />
              <span>Estate / Plantation Location Address</span>
            </div>
            <p className="text-sm font-medium text-slate-200 pl-6 leading-relaxed">{customer.address}</p>
          </div>

          <div className="sm:col-span-2 space-y-1.5 p-4 rounded-2xl bg-slate-900/40 border border-slate-800/40">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>System Record Created On</span>
            </div>
            <p className="text-xs text-slate-400 pl-5">{new Date(customer.created_at).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
