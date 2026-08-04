import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { Users, Calendar, Bell, Plus, ArrowRight, Leaf, Phone, MapPin, AlertCircle, Scale, Layers, Route } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { officer } = useAuth();
  const navigate = useNavigate();

  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalMonthlyKg, setTotalMonthlyKg] = useState(0);
  const [upcomingSupplies, setUpcomingSupplies] = useState([]);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const custRes = await API.get('/customers');
      const allCustomers = custRes.data || [];
      setTotalCustomers(allCustomers.length);

      const totalKg = allCustomers.reduce((acc, c) => acc + (parseFloat(c.monthly_harvest_kg) || 0), 0);
      setTotalMonthlyKg(totalKg);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const sevenDaysLater = new Date();
      sevenDaysLater.setDate(today.getDate() + 7);
      sevenDaysLater.setHours(23, 59, 59, 999);

      const upcoming = allCustomers.filter((c) => {
        const supplyDate = new Date(c.supply_start_date);
        return supplyDate >= today && supplyDate <= sevenDaysLater;
      });
      setUpcomingSupplies(upcoming);

      const notifRes = await API.get('/notifications');
      setRecentNotifications(notifRes.data.notifications || []);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-evergreen-950/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-evergreen-400">
            Tea Extension Officer Dashboard
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
            Welcome back, {officer?.name || 'Officer'} 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Evergreen Tea Company Smallholder Extension Department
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

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Total Tea Farmers */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Tea Smallholders
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-white">{loading ? '...' : totalCustomers}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Registered farmers on roster</p>
          </div>
        </div>

        {/* Monthly Projected Harvest (KG) */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Est. Monthly Harvest
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-evergreen-400">
              {loading ? '...' : `${totalMonthlyKg.toLocaleString()} kg`}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Total monthly green leaf yield</p>
          </div>
        </div>

        {/* Upcoming Tea Delivery Starts (7 Days) */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Upcoming Starts (7D)
            </span>
            <div className="w-9 h-9 rounded-xl bg-evergreen-500/10 text-evergreen-400 flex items-center justify-center border border-evergreen-500/20">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-white">{loading ? '...' : upcomingSupplies.length}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Farmers starting delivery soon</p>
          </div>
        </div>

        {/* Recent Notifications Count */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Unread Alerts
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-extrabold text-white">
              {loading ? '...' : recentNotifications.filter(n => !n.is_read).length}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Actionable harvest notifications</p>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Upcoming Tea Delivery Schedule */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5 sm:p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <Leaf className="w-5 h-5 text-evergreen-400" />
              <h3 className="font-bold text-slate-100 text-base">Upcoming Tea Delivery Schedule (7 Days)</h3>
            </div>
            <button
              onClick={() => navigate('/customers')}
              className="text-xs text-slate-400 hover:text-evergreen-400 flex items-center space-x-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingSupplies.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              No tea delivery start dates scheduled in the next 7 days.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60 overflow-hidden">
              {upcomingSupplies.map((supplier) => (
                <div
                  key={supplier.id}
                  onClick={() => navigate(`/customers/${supplier.id}`)}
                  className="py-3.5 hover:bg-slate-800/40 px-3 rounded-xl transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-sm text-slate-100">{supplier.name}</h4>
                      {supplier.leaf_route && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          {supplier.leaf_route}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Layers className="w-3 h-3 text-evergreen-400" />
                        <span>{supplier.estate_size}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Scale className="w-3 h-3 text-evergreen-400" />
                        <span>{supplier.monthly_harvest_kg} kg/mo</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Phone className="w-3 h-3 text-slate-500" />
                        <span>{supplier.phone_number}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-evergreen-500/10 text-evergreen-400 border border-evergreen-500/20 whitespace-nowrap">
                      Start: {supplier.supply_start_date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Recent Alerts Feed */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-slate-100 text-base">Recent Alerts</h3>
            </div>
            <button
              onClick={() => navigate('/notifications')}
              className="text-xs text-slate-400 hover:text-evergreen-400 transition-colors"
            >
              See All
            </button>
          </div>

          {recentNotifications.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              No recent notifications.
            </div>
          ) : (
            <div className="space-y-3">
              {recentNotifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  onClick={() => navigate('/notifications')}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    !n.is_read
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                      : 'bg-slate-800/40 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-slate-500">{new Date(n.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
