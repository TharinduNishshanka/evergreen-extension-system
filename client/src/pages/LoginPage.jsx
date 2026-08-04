import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = () => {
    setEmail('officer@evergreen.com');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
      <div className="w-full max-w-md">
        {/* Logo Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-evergreen-600 to-evergreen-400 mx-auto flex items-center justify-center shadow-xl shadow-evergreen-900/40 mb-4 glow-green">
            <Leaf className="w-10 h-10 text-slate-950 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Evergreen Tea Co.
          </h1>
          <p className="text-sm text-slate-400 mt-1.5 font-medium">
            Tea Extension Officer Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800">
          <div className="flex items-center space-x-2 text-evergreen-400 text-xs font-bold uppercase tracking-wider mb-6">
            <ShieldCheck className="w-4 h-4" />
            <span>Officer Authentication</span>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm leading-relaxed animate-in fade-in duration-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Email / Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@evergreen.com"
                  required
                  className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-evergreen-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-evergreen-500/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-slate-900/80 border border-slate-700/80 focus:border-evergreen-500 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-evergreen-500/20 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-evergreen-600 to-evergreen-500 hover:from-evergreen-500 hover:to-evergreen-400 text-slate-950 font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-evergreen-900/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-block animate-spin border-2 border-slate-950 border-t-transparent rounded-full w-5 h-5" />
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Links for Sign Up & Demo Credentials */}
          <div className="mt-6 pt-6 border-t border-slate-800 space-y-3 text-center">
            <p className="text-xs text-slate-400">
              Don't have an Extension Officer account?{' '}
              <Link to="/register" className="text-evergreen-400 font-bold hover:underline">
                Create Account (Sign Up)
              </Link>
            </p>
            <div>
              <button
                type="button"
                onClick={fillDemoAccount}
                className="text-xs text-slate-500 hover:text-slate-300 font-medium transition-colors underline underline-offset-4"
              >
                Fill Demo Officer Credentials
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
