import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, X, Zap, PackageSearch, Plus, AlertTriangle, RotateCcw, Tag, DollarSign, Hash, Package } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/library';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const BarcodeScanner = ({ onClose, onFound }) => {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const [status, setStatus] = useState('scanning'); // 'scanning' | 'loading' | 'found' | 'not-found' | 'error'
  const [result, setResult] = useState(null);
  const [scannedRaw, setScannedRaw] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    startScanner();
    return () => stopScanner();
  }, []);

  const startScanner = async () => {
    setStatus('scanning');
    setResult(null);
    setScannedRaw('');
    try {
      readerRef.current = new BrowserMultiFormatReader();
      const devices = await readerRef.current.listVideoInputDevices();
      const deviceId = devices.length > 0 ? devices[0].deviceId : undefined;

      await readerRef.current.decodeFromVideoDevice(deviceId, videoRef.current, async (res, err) => {
        if (res) {
          const scannedText = res.getText();
          stopScanner();
          setScannedRaw(scannedText);
          setStatus('loading');
          await lookupProduct(scannedText);
        }
      });
    } catch (e) {
      setStatus('error');
    }
  };

  const stopScanner = () => {
    try { readerRef.current?.reset(); } catch {}
  };

  const lookupProduct = async (sku) => {
    try {
      const res = await axios.get(`http://localhost:8080/api/products/sku/${sku}`);
      const product = res.data;
      setResult(product);
      setStatus('found');
      toast.success(`Product Detected: ${product.name}`, {
        icon: '📦',
        style: { background: '#0f172a', color: '#e2e8f0', border: '1px solid #10b981' },
        duration: 4000,
      });
      if (onFound) onFound(product);
    } catch (err) {
      if (err.response?.status === 404) {
        setStatus('not-found');
        toast.error(`SKU not recognized: "${sku}". Would you like to add this as a new product?`, {
          icon: '⚠️',
          style: { background: '#0f172a', color: '#e2e8f0', border: '1px solid #ef4444' },
          duration: 6000,
        });
      } else {
        setStatus('error');
        toast.error('Scanner error — check backend connection.');
      }
    }
  };

  const handleViewInDashboard = () => {
    onClose();
    toast.success(`Showing: ${result.name}`, { icon: '🔍' });
  };

  const handleAddNew = () => {
    onClose();
    toast('Redirecting to Add Product form...', { icon: '➕' });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 24 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="glass-panel w-full max-w-md relative z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="p-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/40">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <ScanLine className="text-primary" size={20} />
              Barcode / QR Scanner
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-700 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="p-6">

            {/* ─── SCANNING STATE ─── */}
            {(status === 'scanning' || status === 'loading') && (
              <>
                <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-square mb-4 border border-slate-700/50">
                  <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />

                  {/* Animated scan line */}
                  {status === 'scanning' && (
                    <motion.div
                      className="absolute left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_16px_rgba(59,130,246,0.9)]"
                      animate={{ top: ['15%', '85%', '15%'] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                    />
                  )}

                  {/* Loading overlay */}
                  {status === 'loading' && (
                    <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center gap-3">
                      <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                      <p className="text-slate-300 text-sm font-medium">Looking up SKU...</p>
                      <code className="text-primary text-xs bg-slate-800 px-3 py-1 rounded-full border border-primary/20">
                        {scannedRaw}
                      </code>
                    </div>
                  )}

                  {/* Corner brackets */}
                  {['top-3 left-3 border-t-2 border-l-2 rounded-tl-md',
                    'top-3 right-3 border-t-2 border-r-2 rounded-tr-md',
                    'bottom-3 left-3 border-b-2 border-l-2 rounded-bl-md',
                    'bottom-3 right-3 border-b-2 border-r-2 rounded-br-md'].map((cls, i) => (
                    <div key={i} className={`absolute w-7 h-7 border-primary ${cls}`} />
                  ))}
                </div>
                <p className="text-center text-slate-400 text-sm">
                  Point at a <strong className="text-slate-200">barcode or QR code</strong>
                </p>
              </>
            )}

            {/* ─── FOUND STATE ─── */}
            {status === 'found' && result && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                {/* Success badge */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-500/15 border border-emerald-500/30 rounded-full">
                    <Zap size={14} className="text-emerald-400" />
                    <span className="text-emerald-400 text-sm font-semibold">Product Detected!</span>
                  </div>
                </div>

                {/* Product card */}
                <div className="bg-slate-800/60 border border-emerald-500/20 rounded-2xl p-5 mb-5">
                  {/* Category pill */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 bg-blue-500/15 text-blue-300 border border-blue-500/20 rounded-full flex items-center gap-1">
                      <Tag size={10} /> {result.category}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      result.quantity === 0
                        ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                        : result.quantity <= (result.lowStockThreshold || 10)
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                          : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {result.quantity === 0 ? 'Out of stock' : `${result.quantity} in stock`}
                    </span>
                  </div>

                  <h4 className="text-xl font-bold text-slate-100 mb-3">{result.name}</h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/50 rounded-xl p-3 flex items-center gap-2">
                      <DollarSign size={14} className="text-emerald-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-slate-500">Price</p>
                        <p className="text-slate-100 font-bold">${Number(result.price).toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-3 flex items-center gap-2">
                      <Package size={14} className="text-blue-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-slate-500">Quantity</p>
                        <p className="text-slate-100 font-bold">{result.quantity}</p>
                      </div>
                    </div>
                    <div className="bg-slate-900/50 rounded-xl p-3 col-span-2 flex items-center gap-2">
                      <Hash size={14} className="text-slate-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-slate-500">SKU</p>
                        <code className="text-slate-200 text-sm font-mono">{result.sku}</code>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={startScanner}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-700/60 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-600/40 transition-all"
                  >
                    <RotateCcw size={14} /> Scan Again
                  </button>
                  <button
                    onClick={handleViewInDashboard}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-blue-600 text-white rounded-xl text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all"
                  >
                    <PackageSearch size={14} /> View Product
                  </button>
                </div>
              </motion.div>
            )}

            {/* ─── NOT FOUND STATE ─── */}
            {status === 'not-found' && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <div className="text-center py-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-3">
                    <AlertTriangle size={28} className="text-amber-400" />
                  </div>
                  <h4 className="text-slate-100 font-bold text-lg mb-1">SKU Not Recognized</h4>
                  <p className="text-slate-400 text-sm">No product matched this barcode.</p>
                  <code className="mt-2 inline-block bg-slate-800 text-amber-300 text-xs px-3 py-1.5 rounded-full border border-amber-500/20">
                    {scannedRaw}
                  </code>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 mb-5 text-sm text-amber-300/80">
                  Would you like to add <strong className="text-amber-300">"{scannedRaw}"</strong> as a new product with this SKU?
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={startScanner}
                    className="flex-1 px-4 py-2.5 bg-slate-700/60 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-600/40 transition-all flex items-center justify-center gap-1"
                  >
                    <RotateCcw size={14} /> Try Again
                  </button>
                  <button
                    onClick={handleAddNew}
                    className="flex-1 px-4 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-600/30 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <Plus size={14} /> Add Product
                  </button>
                </div>
              </motion.div>
            )}

            {/* ─── CAMERA ERROR STATE ─── */}
            {status === 'error' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-3">
                  <ScanLine size={28} className="text-red-400" />
                </div>
                <h4 className="text-slate-100 font-bold mb-1">Camera Unavailable</h4>
                <p className="text-slate-400 text-sm mb-4">Allow camera access in browser settings and try again.</p>
                <button
                  onClick={startScanner}
                  className="px-5 py-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-xl text-sm font-medium transition-all"
                >
                  Try Again
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BarcodeScanner;
