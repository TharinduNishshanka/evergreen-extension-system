import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { Users, Search, Plus, Eye, Edit, Trash2, Phone, MapPin, Calendar, X, AlertTriangle, CheckCircle2, Layers, Scale, Route } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [editingCustomer, setEditingCustomer] = useState(null);
  const [deletingCustomerId, setDeletingCustomerId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: '',
    phone_number: '',
    address: '',
    estate_size: '',
    monthly_harvest_kg: '',
    leaf_route: '',
    supply_start_date: ''
  });
  const [editError, setEditError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async (search = searchQuery) => {
    try {
      setLoading(true);
      const res = await API.get('/customers', { params: { search } });
      setCustomers(res.data || []);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    fetchCustomers(val);
  };

  const openEditModal = (cust) => {
    setEditingCustomer(cust);
    setEditForm({
      name: cust.name,
      phone_number: cust.phone_number,
      address: cust.address,
      estate_size: cust.estate_size || '',
      monthly_harvest_kg: cust.monthly_harvest_kg || '',
      leaf_route: cust.leaf_route || '',
      supply_start_date: cust.supply_start_date || ''
    });
    setEditError('');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');

    try {
      await API.put(`/customers/${editingCustomer.id}`, editForm);
      setMessage('Tea supplier updated successfully!');
      setEditingCustomer(null);
      fetchCustomers();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setEditError(err.response?.data?.error || 'Failed to update customer record.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await API.delete(`/customers/${deletingCustomerId}`);
      setMessage('Tea supplier deleted successfully!');
      setDeletingCustomerId(null);
      fetchCustomers();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error('Failed to delete customer:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2">
            <Users className="w-6 h-6 text-evergreen-400" />
            <span>Tea Farmers Directory & Plucking Lines</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage tea smallholders, plucking lines (දළු මාර්ගය), acreage, and monthly green leaf yield
          </p>
        </div>
        <button
          onClick={() => navigate('/add-customer')}
          className="bg-evergreen-600 hover:bg-evergreen-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-evergreen-900/40 flex items-center space-x-2 text-sm transition-all whitespace-nowrap"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Tea Farmer</span>
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-evergreen-500/10 border border-evergreen-500/30 text-evergreen-300 text-sm flex items-center space-x-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-evergreen-400 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by farmer name, phone number, address, estate size, or leaf route line..."
            className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-evergreen-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-evergreen-500/20 transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900/80 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Farmer / Estate Name</th>
                <th className="px-6 py-4">Phone Number</th>
                <th className="px-6 py-4">Plucking Line (දළු මාර්ගය)</th>
                <th className="px-6 py-4">Estate Size</th>
                <th className="px-6 py-4">Monthly Harvest</th>
                <th className="px-6 py-4">Supply Start Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                    Loading tea farmers directory...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                    No tea farmers found matching your search.
                  </td>
                </tr>
              ) : (
                customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-100">
                      {cust.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-300">
                      <span className="flex items-center space-x-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span>{cust.phone_number}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 inline-flex items-center space-x-1">
                        <Route className="w-3 h-3 text-amber-400" />
                        <span>{cust.leaf_route || 'Line A'}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="flex items-center space-x-1 text-evergreen-400 font-medium">
                        <Layers className="w-3.5 h-3.5" />
                        <span>{cust.estate_size}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-200">
                      <span className="flex items-center space-x-1">
                        <Scale className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{cust.monthly_harvest_kg} kg/mo</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-evergreen-500/10 text-evergreen-400 border border-evergreen-500/20 inline-flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{cust.supply_start_date}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => navigate(`/customers/${cust.id}`)}
                        title="View Details"
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(cust)}
                        title="Edit Record"
                        className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingCustomerId(cust.id)}
                        title="Delete Record"
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 w-full max-w-lg border border-slate-700 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingCustomer(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white mb-4">Edit Tea Farmer Record</h3>

            {editError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Farmer / Estate Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editForm.phone_number}
                  onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tea Leaf Plucking Line / Route (දළු මාර්ගය)</label>
                <input
                  type="text"
                  value={editForm.leaf_route}
                  onChange={(e) => setEditForm({ ...editForm, leaf_route: e.target.value })}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Estate Land Size (e.g. 2.5 Acres)</label>
                <input
                  type="text"
                  value={editForm.estate_size}
                  onChange={(e) => setEditForm({ ...editForm, estate_size: e.target.value })}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Monthly Harvest Production (kg/month)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editForm.monthly_harvest_kg}
                  onChange={(e) => setEditForm({ ...editForm, monthly_harvest_kg: e.target.value })}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Address</label>
                <textarea
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  required
                  rows="2"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tea Delivery Start Date</label>
                <input
                  type="date"
                  value={editForm.supply_start_date ? editForm.supply_start_date.split('T')[0] : ''}
                  onChange={(e) => setEditForm({ ...editForm, supply_start_date: e.target.value })}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-evergreen-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-evergreen-500 hover:bg-evergreen-400"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCustomerId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 w-full max-w-md border border-slate-700 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto border border-red-500/20">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Delete Tea Farmer Record?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Are you sure you want to delete this tea supplier? This action cannot be undone.
            </p>
            <div className="flex justify-center space-x-3 pt-2">
              <button
                onClick={() => setDeletingCustomerId(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-500 shadow-lg shadow-red-900/30"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
