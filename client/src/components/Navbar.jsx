import React from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { Leaf, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { officer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-evergreen-700 to-evergreen-500 flex items-center justify-center shadow-lg shadow-evergreen-900/40">
          <Leaf className="w-6 h-6 text-slate-950 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="font-bold text-base sm:text-lg tracking-tight text-white flex items-center space-x-2">
            <span>Evergreen</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-evergreen-500/20 text-evergreen-400 font-semibold border border-evergreen-500/30 uppercase tracking-wider hidden sm:inline-block">
              Tea Extension Portal
            </span>
          </h1>
        </div>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        <NotificationBell />

        <div className="h-6 w-px bg-slate-800 hidden sm:block" />

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-slate-800/60 border border-slate-700/50 rounded-xl px-3 py-1.5">
            <div className="w-7 h-7 rounded-lg bg-evergreen-600/30 text-evergreen-400 flex items-center justify-center font-bold text-xs">
              {officer?.name ? officer.name.charAt(0).toUpperCase() : 'O'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-200 leading-none">{officer?.name}</p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-none">{officer?.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all focus:outline-none"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
