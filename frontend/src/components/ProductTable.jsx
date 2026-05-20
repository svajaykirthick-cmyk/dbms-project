import React, { useRef, useEffect } from 'react';
import { Edit2, Trash2, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import useAuth from '../hooks/useAuth';

/**
 * ProductTable
 * Props:
 *  - products      : array of product objects
 *  - onEdit        : (product) => void
 *  - onDelete      : (id) => void
 *  - highlightId   : id of the last-scanned product — triggers blue glow + auto-scroll
 */
const ProductTable = ({ products, onEdit, onDelete, highlightId }) => {
  const { can, isAdmin } = useAuth();
  const canDelete = can('delete');
  const highlightRef = useRef(null);

  // Auto-scroll to the scanned/highlighted row
  useEffect(() => {
    if (highlightId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightId]);

  return (
    <div className="glass-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/80 text-slate-300 text-sm border-b border-slate-700/50">
              <th className="px-6 py-4 font-semibold rounded-tl-xl">Product</th>
              <th className="px-6 py-4 font-semibold">SKU</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Price</th>
              <th className="px-6 py-4 font-semibold">Stock</th>
              <th className="px-6 py-4 font-semibold text-right rounded-tr-xl">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {products.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-12 text-slate-500">
                  No products found. Add some inventory!
                </td>
              </tr>
            ) : (
              products.map((product, index) => {
                const isHighlighted = product.id === highlightId;
                return (
                  <motion.tr
                    key={product.id}
                    ref={isHighlighted ? highlightRef : null}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.04 }}
                    className={`transition-colors group ${
                      isHighlighted
                        ? 'row-scan-highlight'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-200">{product.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-sm text-slate-400 font-mono bg-slate-900/50 rounded px-2 py-1">
                        {product.sku}
                      </code>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{product.category}</td>
                    <td className="px-6 py-4 font-medium text-slate-200">
                      ${Number(product.price).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <StockBadge
                        quantity={product.quantity}
                        threshold={product.lowStockThreshold || 10}
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Edit: available to ADMIN + USER */}
                        <button
                          onClick={() => onEdit(product)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>

                        {/* Delete: ADMIN only */}
                        {canDelete ? (
                          <button
                            onClick={() => onDelete(product.id)}
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                            title="Move to trash (Admin only)"
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <button
                            disabled
                            className="p-2 text-slate-700 cursor-not-allowed rounded-lg"
                            title="Requires Admin access"
                          >
                            <Lock size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Role info bar — only for non-admins */}
      {!isAdmin && (
        <div className="px-6 py-2 bg-amber-500/5 border-t border-amber-500/10 flex items-center gap-2">
          <Lock size={12} className="text-amber-500" />
          <span className="text-xs text-amber-500/80">
            <strong>Operator</strong> access — Delete requires Admin privileges.
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * StockBadge — reads quantity + threshold and returns the correct colored pill.
 *
 * Out of Stock  (qty = 0)         → Red   + pulsing dot
 * Low Stock     (0 < qty ≤ threshold) → Amber  + slow glow dot
 * Healthy       (qty > threshold)     → Green  + solid dot
 */
const StockBadge = ({ quantity, threshold = 10 }) => {
  if (quantity === 0) {
    return (
      <span className="status-red inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
        Out of Stock
      </span>
    );
  }

  if (quantity <= threshold) {
    return (
      <span className="status-amber inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold animate-pulse">
        <span
          className="w-1.5 h-1.5 rounded-full bg-amber-400"
          style={{ boxShadow: '0 0 6px rgba(251,191,36,0.8)' }}
        />
        Low Stock ({quantity})
      </span>
    );
  }

  return (
    <span className="status-green inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold">
      <span
        className="w-1.5 h-1.5 rounded-full bg-emerald-400"
        style={{ boxShadow: '0 0 5px rgba(52,211,153,0.7)' }}
      />
      In Stock ({quantity})
    </span>
  );
};

export default ProductTable;
