import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, User, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { authService } from '../api/authService';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); // clear previous error
    setLoading(true);
    try {
      await authService.login({ username, password });
      navigate('/dashboard');
    } catch (err) {
      // Show inline error — specific messages for specific cases
      const status = err.response?.status;
      const serverMsg = err.response?.data;

      if (status === 401) {
        setError('Incorrect username or password. Please try again.');
      } else if (status === 0 || !err.response) {
        setError('Cannot connect to server. Make sure the backend is running.');
      } else if (typeof serverMsg === 'string') {
        setError(serverMsg);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel w-full max-w-md p-8 relative z-10 border-t-primary/30 border-t-2"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/20">
            <Lock className="text-primary" size={24} />
          </div>
          <h2 className="text-3xl font-bold text-slate-100 mb-2">Welcome Back</h2>
          <p className="text-slate-400">Sign in to manage your inventory</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          {/* Username field */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-slate-500" />
              </div>
              <input
                required
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                className={`w-full bg-slate-900/50 border rounded-xl pl-10 pr-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 transition-all ${
                  error
                    ? 'border-red-500/60 focus:border-red-500/80 focus:ring-red-500/30'
                    : 'border-slate-700/50 focus:border-primary/50 focus:ring-primary/50'
                }`}
              />
            </div>
          </div>

          {/* Password field with Eye toggle */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              {/* Lock icon — left */}
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-500" />
              </div>

              <input
                required
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                className={`w-full bg-slate-900/50 border rounded-xl pl-10 pr-12 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 transition-all ${
                  error
                    ? 'border-red-500/60 focus:border-red-500/80 focus:ring-red-500/30'
                    : 'border-slate-700/50 focus:border-primary/50 focus:ring-primary/50'
                }`}
              />

              {/* Eye toggle — right */}
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Inline Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3"
              >
                <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-400 font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full relative group bg-primary hover:bg-blue-600 text-white rounded-xl py-3 font-medium transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center gap-2">
              {loading
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
                : <>'Sign In' <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
              }
            </span>
          </button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-5 p-3 bg-slate-800/50 border border-slate-700/40 rounded-xl">
          <p className="text-xs text-slate-500 text-center mb-1.5 font-medium uppercase tracking-wider">Demo Accounts</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => { setUsername('ajay_admin'); setPassword('password123'); setError(''); }}
              className="px-2 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 rounded-lg transition-all text-center"
            >
              👑 ajay_admin
            </button>
            <button
              type="button"
              onClick={() => { setUsername('staff_operator'); setPassword('password123'); setError(''); }}
              className="px-2 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 rounded-lg transition-all text-center"
            >
              🔧 staff_operator
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-slate-400 text-sm">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary hover:text-blue-400 font-medium transition-colors">
            Register here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
