import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, Bell, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Tea Farmers Directory', icon: Users, path: '/customers' },
    { label: 'Add New Farmer', icon: UserPlus, path: '/add-customer' },
    { label: 'Harvest Alerts', icon: Bell, path: '/notifications' },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900/60 border-r border-slate-800 p-4 flex md:flex-col justify-between overflow-x-auto md:overflow-y-auto">
      <div className="flex md:flex-col space-x-1 md:space-x-0 md:space-y-1.5 w-full">
        <div className="hidden md:block px-3 py-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Extension Roster
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-evergreen-600 text-slate-950 font-bold shadow-lg shadow-evergreen-900/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="hidden md:block pt-6 border-t border-slate-800/80">
        <div className="bg-slate-800/40 border border-slate-700/40 rounded-2xl p-4 text-center">
          <Leaf className="w-8 h-8 text-evergreen-400 mx-auto mb-2 opacity-80" />
          <h4 className="font-semibold text-xs text-slate-200">Evergreen Tea Co.</h4>
          <p className="text-[11px] text-slate-400 mt-1">Smallholder Extension v2.0</p>
        </div>
      </div>
    </aside>
  );
}
