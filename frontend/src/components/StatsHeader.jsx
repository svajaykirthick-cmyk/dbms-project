import React from 'react';
import { Package, AlertTriangle, XCircle, TrendingUp, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import useAuth from '../hooks/useAuth';

const StatsHeader = ({ products }) => {
  const { isAdmin, can } = useAuth();

  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (Number(p.price) * p.quantity), 0);
  const outOfStock = products.filter(p => p.quantity === 0).length;
  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= (p.lowStockThreshold || 10)).length;

  const canViewFinancials = can('viewFinancials'); // Admin only

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Total Items"
        value={totalProducts}
        icon={<Package size={24} className="text-blue-400" />}
        gradient="from-blue-500/20 to-transparent"
        delay={0.1}
      />

      {/* Financial stat — Admin sees value, User sees locked */}
      <StatCard
        title="Total Value"
        value={
          canViewFinancials
            ? `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : null
        }
        locked={!canViewFinancials}
        lockedMessage="Admin only"
        icon={<TrendingUp size={24} className="text-emerald-400" />}
        gradient="from-emerald-500/20 to-transparent"
        delay={0.2}
      />

      <StatCard
        title="Low Stock"
        value={lowStock}
        icon={<AlertTriangle size={24} className="text-amber-400" />}
        gradient="from-amber-500/20 to-transparent"
        delay={0.3}
        highlight={lowStock > 0}
      />

      <StatCard
        title="Out of Stock"
        value={outOfStock}
        icon={<XCircle size={24} className="text-red-400" />}
        gradient="from-red-500/20 to-transparent"
        delay={0.4}
        highlight={outOfStock > 0}
      />
    </div>
  );
};

const StatCard = ({ title, value, icon, gradient, delay, highlight, locked, lockedMessage }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className={`glass-panel p-6 relative overflow-hidden group ${highlight ? 'border-red-500/20' : ''}`}
  >
    <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full bg-gradient-to-br ${gradient} blur-2xl group-hover:blur-3xl transition-all duration-500 pointer-events-none`} />
    <div className="flex items-center justify-between relative z-10">
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        {locked ? (
          <div className="flex items-center gap-1.5 mt-1">
            <Lock size={14} className="text-slate-600" />
            <span className="text-slate-600 text-sm font-medium">{lockedMessage}</span>
          </div>
        ) : (
          <h3 className={`text-2xl font-bold ${highlight ? 'text-red-400' : 'text-slate-100'}`}>
            {value}
          </h3>
        )}
      </div>
      <div className={`p-3 rounded-xl border ${locked ? 'bg-slate-900/30 border-slate-800/50 opacity-40' : 'bg-slate-800/50 border-slate-700/50'}`}>
        {icon}
      </div>
    </div>
  </motion.div>
);

export default StatsHeader;
