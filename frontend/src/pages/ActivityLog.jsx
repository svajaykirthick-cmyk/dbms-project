import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Search, RefreshCw, ArrowUp, ArrowDown, Plus, Trash2, RotateCcw } from 'lucide-react';
import Layout from '../components/Layout';
import { SkeletonTableRow } from '../components/SkeletonCard';
import axios from 'axios';

const ACTION_STYLES = {
  CREATE: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', icon: <Plus size={12} />, label: 'CREATE' },
  UPDATE: { bg: 'bg-blue-500/20', text: 'text-blue-400', icon: null, label: 'UPDATE' },
  DELETE: { bg: 'bg-red-500/20', text: 'text-red-400', icon: <Trash2 size={12} />, label: 'DELETE' },
  RESTORE: { bg: 'bg-amber-500/20', text: 'text-amber-400', icon: <RotateCcw size={12} />, label: 'RESTORE' },
};

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/api/audit-logs');
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter(log =>
    log.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.fieldChanged?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.changedBy?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const renderChangeValue = (log) => {
    if (log.fieldChanged === 'quantity') {
      const oldVal = parseInt(log.oldValue);
      const newVal = parseInt(log.newValue);
      const increased = newVal > oldVal;
      return (
        <span className={`flex items-center gap-1 font-semibold ${increased ? 'text-emerald-400' : 'text-red-400'}`}>
          {increased ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
          {log.oldValue ?? '—'} → {log.newValue ?? '—'}
        </span>
      );
    }
    if (!log.oldValue && !log.newValue) return <span className="text-slate-500">—</span>;
    return (
      <span className="text-slate-300 text-sm">
        <span className="text-slate-500 line-through mr-1">{log.oldValue ?? '—'}</span>
        → <span className="text-slate-200">{log.newValue ?? '—'}</span>
      </span>
    );
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 flex items-center gap-3">
              <Clock className="text-primary" size={28} />
              Activity Log
            </h2>
            <p className="text-slate-400 mt-1">Full audit trail — every change, who made it, and when.</p>
          </div>
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg transition-all"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {/* Search */}
        <div className="mb-6 relative max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            className="w-full glass-panel pl-10 pr-4 py-3 bg-slate-800/50 border-slate-700/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-slate-200 placeholder-slate-500 rounded-xl transition-all outline-none"
            placeholder="Search by product, action, or user..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Summary Badges */}
        <div className="flex flex-wrap gap-3 mb-6">
          {Object.entries(ACTION_STYLES).map(([action, style]) => {
            const count = logs.filter(l => l.action === action).length;
            return (
              <span key={action} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${style.bg} ${style.text} border border-current border-opacity-30`}>
                {style.icon} {action} <span className="ml-1 opacity-70">({count})</span>
              </span>
            );
          })}
        </div>

        {/* Table */}
        <div className="glass-panel overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50 bg-slate-800/30">
                {['Time', 'Action', 'Product', 'Field', 'Change', 'By'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 8 }).map((_, i) => <SkeletonTableRow key={i} />)
                : filtered.length === 0
                ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-slate-500">
                      <Clock size={40} className="mx-auto mb-3 opacity-30" />
                      <p>No activity logs found.</p>
                    </td>
                  </tr>
                )
                : filtered.map((log, idx) => {
                  const style = ACTION_STYLES[log.action] || ACTION_STYLES.UPDATE;
                  return (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.02 }}
                      className="border-b border-slate-700/30 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-slate-400 text-sm whitespace-nowrap">
                        {formatDate(log.changedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold w-fit ${style.bg} ${style.text}`}>
                          {style.icon} {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-200 font-medium">{log.productName}</td>
                      <td className="px-4 py-3 text-slate-400 text-sm">
                        <code className="bg-slate-800 px-1.5 py-0.5 rounded text-xs">{log.fieldChanged}</code>
                      </td>
                      <td className="px-4 py-3">{renderChangeValue(log)}</td>
                      <td className="px-4 py-3 text-slate-400 text-sm">{log.changedBy}</td>
                    </motion.tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        <p className="text-slate-600 text-xs text-right mt-3">
          Showing {filtered.length} of {logs.length} events
        </p>
      </motion.div>
    </Layout>
  );
};

export default ActivityLog;
