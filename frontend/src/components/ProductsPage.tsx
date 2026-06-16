'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X, Zap, TrendingUp } from 'lucide-react';
import SearchBar from './SearchBar';
import ProductCard from './ProductCard';
import StatsBar from './StatsBar';
import { api } from '@/lib/api';
import type { Product } from '@/types';

const CATEGORIES = ['Laptop', '2-in-1', 'Desktop', 'All-in-One', 'Gaming', 'Gaming Desktop', 'Mobile Workstation', 'Monitor', 'Chromebook'];
const LIFECYCLES = ['Active', 'End of Sale', 'End of Support', 'Discontinued'];
const SERIES = ['OmniBook Ultra', 'OmniBook X', 'OmniBook 7', 'OmniBook 5', 'OmniBook 3', 'EliteBook Ultra', 'EliteBook X', 'EliteBook 8', 'EliteBook 6', 'ProBook 4', 'Omen', 'ZBook'];

function HeroSection({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <div className="relative overflow-hidden min-h-[320px] flex items-center">
      {/* Animated background */}
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#080E1C] via-transparent to-[#080E1C]" />

      {/* Radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-[#0096D6]/14 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[350px] bg-[#00C8FF]/8 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-[300px] h-[400px] bg-[#0096D6]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Floating orbs */}
      <motion.div
        animate={{ y: [0, -20, 0], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-12 right-1/4 w-4 h-4 rounded-full bg-[#0096D6] blur-md"
      />
      <motion.div
        animate={{ y: [0, 15, 0], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute bottom-12 left-1/3 w-3 h-3 rounded-full bg-[#00C8FF] blur-sm"
      />
      <motion.div
        animate={{ y: [0, -12, 0], x: [0, 8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute top-1/3 right-12 w-2 h-2 rounded-full bg-[#00C8FF] blur-sm"
      />
      <motion.div
        animate={{ y: [0, 10, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        className="absolute bottom-8 right-1/3 w-2.5 h-2.5 rounded-full bg-[#7C3AED] blur-sm"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center gap-2 hp-badge rounded-full px-3 py-1.5 mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#0096D6] status-pulse" />
            <TrendingUp size={12} className="text-[#0096D6]" />
            <span className="text-xs font-semibold text-[#0096D6] tracking-widest uppercase">HP Product Universe</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-3"
          >
            <span className="text-[#E8EDF5]">Explore Every </span>
            <span className="gradient-text">HP Product</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-[#7090B0] text-base max-w-xl mb-8 leading-relaxed"
          >
            Lifecycle status, specs, firmware history & generation family trees.
            <span className="text-[#0096D6] font-semibold"> 109 products</span> across the full HP ecosystem.
          </motion.p>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <SearchBar onSearch={onSearch} />
          </motion.div>

          {/* Quick filters */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-2 mt-5"
          >
            {['OmniBook', 'EliteBook', 'Omen', 'ZBook', 'AI PC'].map(tag => (
              <button key={tag} onClick={() => onSearch(tag)}
                className="text-xs px-3.5 py-1.5 rounded-full bg-[#0F1A2E] border border-[#1E2F50] text-[#6080A0] hover:border-[#0096D6]/60 hover:text-[#0096D6] hover:bg-[#0096D6]/8 transition-all font-medium">
                {tag}
              </button>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [lifecycle, setLifecycle] = useState('');
  const [series, setSeries] = useState('');
  const [aiOnly, setAiOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [offset, setOffset] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: '24', offset: String(offset) };
      if (query) params.q = query;
      if (category) params.category = category;
      if (lifecycle) params.lifecycle = lifecycle;
      if (series) params.series = series;
      if (aiOnly) params.ai_pc = 'true';

      const fn = query ? api.products.search : api.products.list;
      const data = await fn(params);
      if (offset === 0) setProducts(data.products);
      else setProducts(prev => [...prev, ...data.products]);
      setTotal(data.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [query, category, lifecycle, series, aiOnly, offset]);

  useEffect(() => { setOffset(0); }, [query, category, lifecycle, series, aiOnly]);
  useEffect(() => { load(); }, [load]);

  const activeFilters = [category, lifecycle, series, aiOnly ? 'AI PC only' : ''].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#080E1C]">
      <HeroSection onSearch={setQuery} />
      <StatsBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter toolbar */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium transition-all ${showFilters ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/8' : 'border-[#1E2F50] text-[#6080A0] hover:border-[#0096D6]/40 hover:text-[#E8EDF5]'}`}
          >
            <Filter size={14} />
            Filters
            {activeFilters.length > 0 && (
              <span className="bg-[#0096D6] text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold">{activeFilters.length}</span>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAiOnly(!aiOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-medium transition-all ${aiOnly ? 'border-[#00C8FF]/60 text-[#00C8FF] bg-[#00C8FF]/8' : 'border-[#1E2F50] text-[#6080A0] hover:border-[#00C8FF]/30'}`}
          >
            <Zap size={13} />
            AI PC
          </motion.button>

          <AnimatePresence>
            {activeFilters.map(f => (
              <motion.button
                key={f}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => {
                  if (f === category) setCategory('');
                  else if (f === lifecycle) setLifecycle('');
                  else if (f === series) setSeries('');
                  else if (f === 'AI PC only') setAiOnly(false);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#0096D6]/10 text-[#0096D6] border border-[#0096D6]/25 text-xs hover:bg-[#0096D6]/20 transition-all"
              >
                {f} <X size={10} />
              </motion.button>
            ))}
          </AnimatePresence>

          <div className="ml-auto flex items-center gap-2">
            {!loading && <span className="text-xs text-[#5A7898]">{total.toLocaleString()} results</span>}
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mb-6 glass-card rounded-2xl p-5 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: 'Category', items: CATEGORIES, value: category, set: setCategory },
                  { label: 'Lifecycle', items: LIFECYCLES, value: lifecycle, set: setLifecycle },
                  { label: 'Series', items: SERIES, value: series, set: setSeries },
                ].map(({ label, items, value, set }) => (
                  <div key={label}>
                    <p className="text-[10px] font-bold text-[#6080A0] uppercase tracking-widest mb-2.5">{label}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map(item => (
                        <button key={item} onClick={() => set(value === item ? '' : item)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${value === item ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/8' : 'border-[#1E2F50] text-[#6080A0] hover:border-[#0096D6]/40'}`}>
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product grid */}
        {loading && products.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="h-52 rounded-xl shimmer-bg"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 text-center">
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }} className="text-5xl mb-4">🔍</motion.div>
            <p className="text-lg font-semibold text-[#8899BB]">No products found</p>
            <p className="text-sm text-[#6080A0] mt-1">Try different search terms or filters</p>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
          >
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i % 24} />)}
          </motion.div>
        )}

        {/* Load more */}
        {products.length < total && !loading && (
          <div className="flex justify-center mt-12">
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(0, 150, 214, 0.2)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setOffset(products.length)}
              className="px-8 py-3 rounded-xl border border-[#0096D6]/30 text-[#0096D6] text-sm font-medium bg-[#0096D6]/5 hover:bg-[#0096D6]/10 transition-all"
            >
              Load more <span className="text-[#3A5070]">({total - products.length} remaining)</span>
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
