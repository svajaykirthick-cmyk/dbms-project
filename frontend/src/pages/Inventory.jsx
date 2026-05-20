import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Download, Trash2, Filter,
  ChevronLeft, ChevronRight, X, Package, Edit2, Lock
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Layout from '../components/Layout';
import ProductTable from '../components/ProductTable';
import { inventoryService } from '../api/inventoryService';
import useAuth from '../hooks/useAuth';
import axios from 'axios';

const PAGE_SIZE = 10;

const STOCK_FILTER_OPTIONS = [
  { value: 'all',       label: 'All Status' },
  { value: 'in-stock',  label: '🟢 In Stock' },
  { value: 'low-stock', label: '🟡 Low Stock' },
  { value: 'out',       label: '🔴 Out of Stock' },
];

const Inventory = () => {
  const { isAdmin, can } = useAuth();
  const canDelete = can('delete');

  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [searchQuery, setSearchQuery]   = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter]   = useState('all');
  const [currentPage, setCurrentPage]   = useState(1);
  const [selectedIds, setSelectedIds]   = useState([]);

  // ── Modal state (Edit/Add) ──────────────────────────────────
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData]         = useState({ name: '', sku: '', category: '', price: '', quantity: '' });

  // ── Load products ───────────────────────────────────────────
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await inventoryService.getAllProducts();
      setProducts(res.data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  // ── Derived: unique categories ──────────────────────────────
  const categories = useMemo(() => {
    const cats = [...new Set(products.map(p => p.category).filter(Boolean))].sort();
    return cats;
  }, [products]);

  // ── Filtered + searched products ────────────────────────────
  const filtered = useMemo(() => {
    let list = products;

    // Text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      list = list.filter(p => p.category === categoryFilter);
    }

    // Stock status filter
    if (stockFilter === 'out')      list = list.filter(p => p.quantity === 0);
    if (stockFilter === 'low-stock') list = list.filter(p => p.quantity > 0 && p.quantity <= (p.lowStockThreshold || 10));
    if (stockFilter === 'in-stock') list = list.filter(p => p.quantity > (p.lowStockThreshold || 10));

    return list;
  }, [products, searchQuery, categoryFilter, stockFilter]);

  // Reset to page 1 when filters change
  useEffect(() => setCurrentPage(1), [searchQuery, categoryFilter, stockFilter]);

  // ── Pagination ──────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // ── CRUD handlers ───────────────────────────────────────────
  const handleOpenModal = (product = null) => {
    setEditingProduct(product);
    setFormData(product
      ? { name: product.name, sku: product.sku, category: product.category, price: product.price, quantity: product.quantity }
      : { name: '', sku: '', category: '', price: '', quantity: '' }
    );
    setIsModalOpen(true);
  };

  const handleCloseModal = () => { setIsModalOpen(false); setEditingProduct(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await inventoryService.updateProduct(editingProduct.id, formData);
        toast.success('Product updated!');
      } else {
        await inventoryService.createProduct(formData);
        toast.success('Product added!');
      }
      handleCloseModal();
      fetchProducts();
    } catch {
      toast.error('Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Move this product to trash?')) return;
    try {
      await inventoryService.deleteProduct(id);
      toast.success('Moved to trash');
      fetchProducts();
    } catch {
      toast.error('Delete failed');
    }
  };

  // ── Bulk delete (Admin only) ────────────────────────────────
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Move ${selectedIds.length} items to trash?`)) return;
    try {
      await Promise.all(selectedIds.map(id => inventoryService.deleteProduct(id)));
      toast.success(`${selectedIds.length} items moved to trash`);
      setSelectedIds([]);
      fetchProducts();
    } catch {
      toast.error('Bulk delete failed');
    }
  };

  const handleCsvExport = () => {
    window.open('http://localhost:8080/api/products/export/csv', '_blank');
  };

  const toggleSelect = (id) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleSelectAll = () =>
    setSelectedIds(selectedIds.length === paginated.length ? [] : paginated.map(p => p.id));

  // ── Stats bar ───────────────────────────────────────────────
  const total    = products.length;
  const outCount = products.filter(p => p.quantity === 0).length;
  const lowCount = products.filter(p => p.quantity > 0 && p.quantity <= (p.lowStockThreshold || 10)).length;

  return (
    <Layout>
      <Toaster position="top-right" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>

        {/* ── Page Header ── */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
              Inventory Management
            </h2>
            <p className="text-slate-400 mt-1">
              {total} total items &nbsp;·&nbsp;
              <span className="text-red-400">{outCount} out of stock</span> &nbsp;·&nbsp;
              <span className="text-amber-400">{lowCount} low stock</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Admin-exclusive toolbar */}
            {isAdmin && (
              <>
                {selectedIds.length > 0 && (
                  <button onClick={handleBulkDelete}
                    className="flex items-center gap-1.5 px-3 py-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-all">
                    <Trash2 size={14} /> Bulk Delete ({selectedIds.length})
                  </button>
                )}
                <button onClick={handleCsvExport}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-sm transition-all">
                  <Download size={14} /> Export CSV
                </button>
              </>
            )}
            <button onClick={() => handleOpenModal()}
              className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white px-5 py-2 rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.4)] hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] transition-all font-medium text-sm">
              <Plus size={16} /> Add Product
            </button>
          </div>
        </header>

        {/* ── Quick Stats ── */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Products', value: total,    color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/20' },
            { label: 'Low Stock',      value: lowCount, color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20' },
            { label: 'Out of Stock',   value: outCount, color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20' },
          ].map(s => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className={`glass-panel p-4 border ${s.bg}`}>
              <p className="text-xs text-slate-400 font-medium mb-1">{s.label}</p>
              <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* ── Search + Filters ── */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          {/* Search */}
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search by name, SKU, or category…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full glass-panel pl-9 pr-10 py-2.5 bg-slate-800/50 border-slate-700/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-slate-200 placeholder-slate-500 rounded-xl text-sm transition-all outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Category filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="pl-8 pr-8 py-2.5 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-sm focus:outline-none focus:border-primary/50 appearance-none cursor-pointer min-w-[160px]"
            >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Stock status filter */}
          <select
            value={stockFilter}
            onChange={e => setStockFilter(e.target.value)}
            className="px-4 py-2.5 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-sm focus:outline-none focus:border-primary/50 appearance-none cursor-pointer min-w-[150px]"
          >
            {STOCK_FILTER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* ── Results count ── */}
        <p className="text-xs text-slate-500 mb-3">
          Showing <strong className="text-slate-300">{paginated.length}</strong> of{' '}
          <strong className="text-slate-300">{filtered.length}</strong> results
          {(searchQuery || categoryFilter !== 'all' || stockFilter !== 'all') && (
            <button onClick={() => { setSearchQuery(''); setCategoryFilter('all'); setStockFilter('all'); }}
              className="ml-2 text-primary hover:underline">
              Clear filters
            </button>
          )}
        </p>

        {/* ── Table ── */}
        {loading ? (
          <div className="glass-panel p-16 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-slate-400 text-sm">Loading inventory…</p>
            </div>
          </div>
        ) : (
          <div className="glass-panel overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/80 text-slate-300 text-sm border-b border-slate-700/50">
                  {/* Bulk select — admin only */}
                  {isAdmin && (
                    <th className="px-4 py-4 w-10">
                      <input
                        type="checkbox"
                        checked={selectedIds.length === paginated.length && paginated.length > 0}
                        onChange={toggleSelectAll}
                        className="cursor-pointer accent-primary w-4 h-4"
                      />
                    </th>
                  )}
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">SKU</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Price</th>
                  <th className="px-6 py-4 font-semibold">Stock</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6} className="text-center py-16 text-slate-500">
                      <Package size={32} className="mx-auto mb-3 opacity-30" />
                      No products match your filters.
                    </td>
                  </tr>
                ) : (
                  paginated.map((product, index) => (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.15, delay: index * 0.03 }}
                      className={`hover:bg-slate-800/40 transition-colors group ${
                        selectedIds.includes(product.id) ? 'bg-primary/5 border-l-2 border-l-primary/60' : ''
                      }`}
                    >
                      {/* Bulk select checkbox */}
                      {isAdmin && (
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(product.id)}
                            onChange={() => toggleSelect(product.id)}
                            className="cursor-pointer accent-primary w-4 h-4"
                          />
                        </td>
                      )}

                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-200">{product.name}</div>
                      </td>

                      <td className="px-6 py-4">
                        <code className="text-xs text-slate-400 font-mono bg-slate-900/50 rounded px-2 py-1">
                          {product.sku}
                        </code>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-xs px-2 py-1 bg-slate-700/50 text-slate-300 rounded-md border border-slate-600/30">
                          {product.category}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-200">
                        ${Number(product.price).toFixed(2)}
                      </td>

                      <td className="px-6 py-4">
                        <StockBadge quantity={product.quantity} threshold={product.lowStockThreshold || 10} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenModal(product)}
                            className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="Edit">
                            <Edit2 size={15} />
                          </button>
                          {canDelete ? (
                            <button onClick={() => handleDelete(product.id)}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                              title="Delete">
                              <Trash2 size={15} />
                            </button>
                          ) : (
                            <button disabled className="p-2 text-slate-700 cursor-not-allowed rounded-lg" title="Requires Admin">
                              <Lock size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-700/50 flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(n => n === 1 || n === totalPages || Math.abs(n - currentPage) <= 1)
                    .reduce((acc, n, i, arr) => {
                      if (i > 0 && n - arr[i - 1] > 1) acc.push('…');
                      acc.push(n);
                      return acc;
                    }, [])
                    .map((item, i) =>
                      item === '…' ? (
                        <span key={`ellipsis-${i}`} className="px-2 text-slate-500 text-sm">…</span>
                      ) : (
                        <button
                          key={item}
                          onClick={() => setCurrentPage(item)}
                          className={`w-8 h-8 text-sm rounded-lg transition-all font-medium ${
                            currentPage === item
                              ? 'bg-primary text-white shadow-[0_0_10px_rgba(59,130,246,0.5)]'
                              : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )
                  }
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Role bar for operators */}
            {!isAdmin && (
              <div className="px-6 py-2 bg-amber-500/5 border-t border-amber-500/10 flex items-center gap-2">
                <Lock size={12} className="text-amber-500" />
                <span className="text-xs text-amber-500/80">
                  <strong>Operator</strong> access — Delete and Bulk actions require Admin privileges.
                </span>
              </div>
            )}
          </div>
        )}

        {/* ── Add / Edit Modal ── */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={handleCloseModal}
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="glass-panel w-full max-w-lg relative z-10 overflow-hidden">
                <div className="p-6 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/30">
                  <h3 className="text-xl font-bold text-slate-100">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button onClick={handleCloseModal} className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-700 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleSave} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-300 mb-1">Product Name</label>
                      <input required type="text"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50"
                        value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">SKU</label>
                      <input type="text" placeholder="Auto-generated if empty"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-primary/50"
                        value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                      <input required type="text"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50"
                        value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Price ($)</label>
                      <input required type="number" step="0.01" min="0.01"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50"
                        value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Quantity</label>
                      <input required type="number" min="0"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50"
                        value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                    </div>
                  </div>
                  <div className="pt-4 mt-2 border-t border-slate-700/50 flex justify-end gap-3">
                    <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">
                      Cancel
                    </button>
                    <button type="submit"
                      className="px-6 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg shadow-lg shadow-primary/30 transition-all font-medium">
                      Save Product
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </Layout>
  );
};

// ── Stock Badge (mirrored from ProductTable) ──────────────────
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
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" style={{ boxShadow: '0 0 6px rgba(251,191,36,0.8)' }} />
        Low Stock ({quantity})
      </span>
    );
  }
  return (
    <span className="status-green inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 5px rgba(52,211,153,0.7)' }} />
      In Stock ({quantity})
    </span>
  );
};

export default Inventory;
