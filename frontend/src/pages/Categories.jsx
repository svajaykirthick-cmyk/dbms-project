import React from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { Tag } from 'lucide-react';

const Categories = () => {
  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <header className="mb-8">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">Categories Analytics</h2>
          <p className="text-slate-400 mt-1">Manage and view stock aggregations per category.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CategoryCard name="Electronics" count={12} color="from-blue-500/20 to-indigo-500/0" border="border-blue-500/30" text="text-blue-400" />
            <CategoryCard name="Accessories" count={30} color="from-purple-500/20 to-fuchsia-500/0" border="border-purple-500/30" text="text-purple-400" />
            <CategoryCard name="Monitors" count={3} color="from-amber-500/20 to-orange-500/0" border="border-amber-500/30" text="text-amber-400" />
        </div>
      </motion.div>
    </Layout>
  );
};

const CategoryCard = ({ name, count, color, border, text }) => (
    <div className={`glass-panel p-6 border ${border} bg-gradient-to-br ${color} transition-all hover:scale-105`}>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-200">{name}</h3>
            <Tag className={text} size={20} />
        </div>
        <p className="text-3xl font-bold text-slate-100">{count} <span className="text-sm font-normal text-slate-400">Items</span></p>
    </div>
);

export default Categories;
