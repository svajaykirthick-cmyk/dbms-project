import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trash2, Package } from 'lucide-react';
import Layout from '../components/Layout';
import { SkeletonTableRow } from '../components/SkeletonCard';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const DeletedItems = () => {
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDeleted = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/api/products/deleted');
      setDeletedProducts(res.data);
    } catch (err) {
      toast.error('Failed to load deleted products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDeleted(); }, []);

  const handleRestore = async (id, name) => {
    try {
      await axios.put(`http://localhost:8080/api/products/${id}/restore`);
      toast.success(`"${name}" restored successfully!`);
      fetchDeleted();
    } catch (err) {
      toast.error('Failed to restore product');
    }
  };

  return (
    <Layout>
      <Toaster position="top-right" />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <header className="mb-8">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-slate-400 flex items-center gap-3">
            <Trash2 className="text-red-400" size={28} />
            Deleted Items
          </h2>
          <p className="text-slate-400 mt-1">
            Soft-deleted products. Nothing is permanently removed — restore anytime.
          </p>
        </header>

        <div className="glass-panel overflow-hidden">
          {deletedProducts.length === 0 && !loading ? (
            <div className="text-center py-16 text-slate-500">
              <Package size={48} className="mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">Trash is empty</p>
              <p className="text-sm mt-1">Deleted products will appear here and can be restored.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50 bg-slate-800/30">
                  {['Product Name', 'SKU', 'Category', 'Price', 'Qty', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => <SkeletonTableRow key={i} />)
                  : deletedProducts.map((p, idx) => (
                      <motion.tr
                        key={p.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        className="border-b border-slate-700/30 bg-red-900/5 hover:bg-red-900/10 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-400 line-through">{p.name}</td>
                        <td className="px-4 py-3">
                          <code className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded">{p.sku}</code>
                        </td>
                        <td className="px-4 py-3 text-slate-400">{p.category}</td>
                        <td className="px-4 py-3 text-slate-400">${Number(p.price).toFixed(2)}</td>
                        <td className="px-4 py-3 text-slate-400">{p.quantity}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleRestore(p.id, p.name)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-600/30 rounded-lg text-xs font-semibold transition-all"
                          >
                            <RotateCcw size={13} />
                            Restore
                          </button>
                        </td>
                      </motion.tr>
                    ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </Layout>
  );
};

export default DeletedItems;
