import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { Bell, CheckCheck, Leaf, Phone, MapPin, ExternalLink, Layers, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await API.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.is_read;
    return true;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2">
            <Bell className="w-6 h-6 text-amber-400" />
            <span>Tea Harvest & Delivery Alerts</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Automated notifications for upcoming and today's tea supply delivery dates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-evergreen-400 font-semibold px-4 py-2 rounded-xl text-xs flex items-center space-x-2 transition-all self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'all'
              ? 'bg-evergreen-600 text-slate-950 shadow-md shadow-evergreen-900/40'
              : 'text-slate-400 hover:text-white bg-slate-800/40'
          }`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'unread'
              ? 'bg-evergreen-600 text-slate-950 shadow-md shadow-evergreen-900/40'
              : 'text-slate-400 hover:text-white bg-slate-800/40'
          }`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      {/* Notification Cards Feed */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-12 text-center text-slate-500">Loading notifications log...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="glass-card p-12 rounded-2xl border border-slate-800 text-center text-slate-400 text-sm">
            <Leaf className="w-10 h-10 text-slate-600 mx-auto mb-3 opacity-60" />
            No harvest notifications found under this view.
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`glass-card p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                !n.is_read ? 'border-amber-500/30 bg-amber-500/5' : 'border-slate-800/80'
              }`}
            >
              <div className="flex items-start space-x-3 flex-1 min-w-0">
                <div className={`p-2.5 rounded-xl mt-0.5 ${!n.is_read ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-500'}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-slate-100 leading-snug">{n.message}</p>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
                    <span className="flex items-center space-x-1 font-medium text-slate-200">
                      <Leaf className="w-3.5 h-3.5 text-evergreen-400" />
                      <span>{n.customer_name}</span>
                    </span>
                    {n.estate_size && (
                      <span className="flex items-center space-x-1">
                        <Layers className="w-3.5 h-3.5 text-slate-500" />
                        <span>{n.estate_size}</span>
                      </span>
                    )}
                    {n.monthly_harvest_kg && (
                      <span className="flex items-center space-x-1">
                        <Scale className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{n.monthly_harvest_kg} kg/mo</span>
                      </span>
                    )}
                    <span className="flex items-center space-x-1">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span>{n.customer_phone}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-end sm:self-center flex-shrink-0">
                {!n.is_read && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/20 transition-colors inline-flex items-center space-x-1"
                    title="Mark Read"
                  >
                    <CheckCheck className="w-4 h-4" />
                    <span className="hidden sm:inline">Mark Read</span>
                  </button>
                )}
                <button
                  onClick={() => navigate(`/customers/${n.customer_id}`)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  title="View Farmer Record"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
