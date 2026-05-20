import React, { useState, useEffect } from 'react';
import { Search, Plus, X, Upload, Download, FileText, ScanLine } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

import Sidebar from '../components/Sidebar';
import StatsHeader from '../components/StatsHeader';
import ProductTable from '../components/ProductTable';
import Layout from '../components/Layout';
import BarcodeScanner from '../components/BarcodeScanner';
import { SkeletonChart } from '../components/SkeletonCard';
import { inventoryService } from '../api/inventoryService';
import axios from 'axios';
import useAuth from '../hooks/useAuth';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'];

const Dashboard = () => {
  const { user, isAdmin, can } = useAuth();
  const [highlightId, setHighlightId] = useState(null);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [chartData, setChartData] = useState({ categories: [], topExpensive: [] });
  const [chartLoading, setChartLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [stockAdded, setStockAdded] = useState(null);
  const [stockLoading, setStockLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '', sku: '', category: '', price: '', quantity: ''
  });

  useEffect(() => {
    fetchProducts();
    fetchChartData();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await inventoryService.getAllProducts();
      setProducts(res.data);
    } catch (err) {
      toast.error('Failed to load products');
    }
  };

  const fetchChartData = async () => {
    setChartLoading(true);
    try {
      const [catRes, topRes] = await Promise.all([
        axios.get('http://localhost:8080/api/dashboard/category-distribution'),
        axios.get('http://localhost:8080/api/dashboard/top-expensive'),
      ]);
      const categories = Object.entries(catRes.data).map(([name, value]) => ({ name, value }));
      setChartData({ categories, topExpensive: topRes.data });
    } catch (err) {
      console.error('Chart data failed:', err);
    } finally {
      setChartLoading(false);
    }
  };

  const fetchStockInRange = async () => {
    if (!dateRange.from || !dateRange.to) { toast.error('Select both dates'); return; }
    setStockLoading(true);
    try {
      const res = await axios.get(`http://localhost:8080/api/dashboard/stock-added?from=${dateRange.from}&to=${dateRange.to}`);
      setStockAdded(res.data);
    } catch {
      toast.error('Failed to fetch stock data for range');
    } finally {
      setStockLoading(false);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ name: product.name, sku: product.sku, category: product.category, price: product.price, quantity: product.quantity });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', sku: '', category: '', price: '', quantity: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => { setEditingProduct(null); setFormData({ name: '', sku: '', category: '', price: '', quantity: '' }); }, 200);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await inventoryService.updateProduct(editingProduct.id, formData);
        toast.success('Product updated successfully');
      } else {
        await inventoryService.createProduct(formData);
        toast.success('Product added successfully');
      }
      fetchProducts();
      fetchChartData();
      handleCloseModal();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'An error occurred';
      toast.error(errorMsg);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Move this product to trash? It can be restored from Deleted Items.')) {
      try {
        await inventoryService.deleteProduct(id);
        toast.success('Product moved to trash');
        fetchProducts();
        fetchChartData();
      } catch {
        toast.error('Failed to delete product');
      }
    }
  };

  // CSV Import
  const handleCsvImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const toastId = toast.loading('Importing CSV...');
    try {
      const res = await axios.post('http://localhost:8080/api/products/import/csv', formData);
      const { imported, failed } = res.data;
      toast.dismiss(toastId);
      toast.success(`Imported ${imported} products${failed > 0 ? `, ${failed} failed` : ''}`);
      fetchProducts();
      fetchChartData();
    } catch {
      toast.dismiss(toastId);
      toast.error('CSV import failed');
    }
    e.target.value = '';
  };

  // CSV Export
  const handleCsvExport = () => {
    window.open('http://localhost:8080/api/products/export/csv', '_blank');
  };

  // PDF Export
  const handlePdfExport = () => {
    window.open('http://localhost:8080/api/products/export/pdf', '_blank');
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const CustomTooltipPie = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 shadow-xl">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-primary">{payload[0].value} products</p>
        </div>
      );
    }
    return null;
  };

  const CustomTooltipBar = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 shadow-xl max-w-[180px]">
          <p className="font-semibold truncate">{label}</p>
          <p className="text-emerald-400">${Number(payload[0].value).toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <Toaster position="top-right" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              {isAdmin
                ? <>Welcome to <span className="font-black text-white">AJ</span><span className="font-normal text-slate-400">-Node</span>, {user?.username?.replace('_admin', '') || 'Ajay'}. 👋</>
                : 'Inventory Dashboard'
              }
            </h2>
            <p className="text-slate-400 mt-1">
              {isAdmin ? 'You have full control — manage products, view analytics, and export reports.' : 'View and manage your store\'s products and stock levels.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Toolbar */}
            <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg cursor-pointer text-sm transition-all" title="Bulk Import CSV">
              <Upload size={15} /> Import CSV
              <input type="file" accept=".csv" className="hidden" onChange={handleCsvImport} />
            </label>
            <button onClick={handleCsvExport} className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-sm transition-all" title="Export CSV">
              <Download size={15} /> Export CSV
            </button>
            <button onClick={handlePdfExport} className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-sm transition-all" title="Export PDF">
              <FileText size={15} /> PDF
            </button>
            <button onClick={() => setIsScannerOpen(true)} className="flex items-center gap-1.5 px-3 py-2 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-600/30 text-violet-400 rounded-lg text-sm transition-all">
              <ScanLine size={15} /> Scan
            </button>
            <button onClick={() => handleOpenModal()} className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white px-5 py-2 rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.5)] hover:shadow-[0_0_25px_rgba(59,130,246,0.7)] transition-all font-medium text-sm">
              <Plus size={16} /> Add Product
            </button>
          </div>
        </header>

        <StatsHeader products={products} />

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Pie Chart */}
          {chartLoading ? <SkeletonChart height={260} /> : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6">
              <h3 className="text-base font-semibold text-slate-200 mb-4">📦 Stock by Category</h3>
              {chartData.categories.length === 0 ? (
                <p className="text-slate-500 text-center py-16">No data yet — add some products!</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={chartData.categories} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {chartData.categories.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltipPie />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </motion.div>
          )}

          {/* Bar Chart */}
          {chartLoading ? <SkeletonChart height={260} /> : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6">
              <h3 className="text-base font-semibold text-slate-200 mb-4">💰 Top 5 Most Expensive</h3>
              {chartData.topExpensive.length === 0 ? (
                <p className="text-slate-500 text-center py-16">No data yet — add some products!</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartData.topExpensive} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} interval={0} width={60}
                      tickFormatter={(v) => v.length > 10 ? v.slice(0, 10) + '…' : v} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip content={<CustomTooltipBar />} cursor={{ fill: 'rgba(59,130,246,0.08)' }} />
                    <Bar dataKey="price" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                      {chartData.topExpensive.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </motion.div>
          )}
        </div>

        {/* Date Range Filter */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-5 mb-8">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">📅 Stock Value Added — Date Range Filter</h3>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">From</label>
              <input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({ ...p, from: e.target.value }))}
                className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:border-primary/50 focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">To</label>
              <input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({ ...p, to: e.target.value }))}
                className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm focus:border-primary/50 focus:outline-none" />
            </div>
            <button onClick={fetchStockInRange} disabled={stockLoading}
              className="px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-all disabled:opacity-50">
              {stockLoading ? 'Loading…' : 'Apply Filter'}
            </button>
            {stockAdded && (
              <div className="flex gap-6 ml-4">
                <div>
                  <p className="text-xs text-slate-400">Products Added</p>
                  <p className="text-xl font-bold text-slate-100">{stockAdded.productsAdded}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Value</p>
                  <p className="text-xl font-bold text-emerald-400">${Number(stockAdded.totalValueAdded).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Search & Table */}
        <div className="mb-6 relative max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          </div>
          <input type="text" className="w-full glass-panel pl-10 pr-4 py-3 bg-slate-800/50 border-slate-700/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-slate-200 placeholder-slate-500 rounded-xl transition-all outline-none"
            placeholder="Search by name, category, or SKU..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>

        <ProductTable products={filteredProducts} onEdit={handleOpenModal} onDelete={handleDelete} highlightId={highlightId} />
      </motion.div>

      {/* Barcode Scanner */}
      {isScannerOpen && <BarcodeScanner onClose={() => setIsScannerOpen(false)} onFound={(p) => {
        setIsScannerOpen(false);
        setSearchQuery('');       // clear search so the row is visible in full table
        setHighlightId(p.id);    // trigger blue glow on that row
        setTimeout(() => setHighlightId(null), 4500); // clear after 3 pulses (1.2s × 3 + buffer)
      }} />}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleCloseModal} className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="glass-panel w-full max-w-lg relative z-10 overflow-hidden">
              <div className="p-6 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/30">
                <h3 className="text-xl font-bold text-slate-100">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors p-1 rounded-md hover:bg-slate-700"><X size={20} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-1">Product Name</label>
                    <input required type="text" className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">SKU (Optional)</label>
                    <input type="text" placeholder="Auto-generated if empty" className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50 placeholder:text-slate-600" value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                    <input required type="text" className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Price ($)</label>
                    <input required type="number" step="0.01" min="0.01" className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Quantity</label>
                    <input required type="number" min="0" className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-primary/50" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                  </div>
                </div>
                <div className="pt-4 mt-6 border-t border-slate-700/50 flex justify-end gap-3">
                  <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-slate-300 hover:text-white transition-colors">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg shadow-lg shadow-primary/30 transition-all font-medium">Save Product</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
};

export default Dashboard;
