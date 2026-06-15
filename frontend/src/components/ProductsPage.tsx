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
const SERIES = ['OmniBook Ultra', 'OmniBook X', 'OmniBook 7', 'OmniBook 5', 'OmniBook 3', 'EliteBook Ultra', 'EliteBook X', 'EliteBook 8', 'EliteBook 6', 'ProBook 4', 'ProBook 2', 'Omen', 'ZBook'];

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

  const activeFilters = [category, lifecycle, series, aiOnly ? 'AI PC' : ''].filter(Boolean);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0A0F1E] to-[#0A0F1E] border-b border-[#1E2A4A]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,150,214,0.08)_0%,transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} className="text-[#0096D6]" />
              <span className="text-xs text-[#0096D6] font-medium uppercase tracking-widest">HP Product Universe</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#E8EDF5] mb-2">
              Explore <span className="gradient-text">Every HP Product</span>
            </h1>
            <p className="text-[#4A5B7A] text-sm mb-6 max-w-lg">
              Lifecycle status, specs, firmware, and generation family trees — all in one place.
            </p>
            <SearchBar onSearch={setQuery} />
          </motion.div>
        </div>
      </div>

      {/* Stats bar */}
      <StatsBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter toolbar */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${showFilters ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/10' : 'border-[#1E2A4A] text-[#8899BB] hover:border-[#0096D6]/50'}`}
          >
            <Filter size={14} />
            Filters
            {activeFilters.length > 0 && <span className="bg-[#0096D6] text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">{activeFilters.length}</span>}
          </button>

          <button
            onClick={() => setAiOnly(!aiOnly)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-all ${aiOnly ? 'border-[#00C8FF]/50 text-[#00C8FF] bg-[#00C8FF]/10' : 'border-[#1E2A4A] text-[#8899BB] hover:border-[#00C8FF]/30'}`}
          >
            <Zap size={13} />
            AI PC only
          </button>

          {activeFilters.map(f => (
            <button key={f} onClick={() => {
              if (f === category) setCategory('');
              else if (f === lifecycle) setLifecycle('');
              else if (f === series) setSeries('');
              else if (f === 'AI PC') setAiOnly(false);
            }} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0096D6]/10 text-[#0096D6] border border-[#0096D6]/30 text-xs hover:bg-[#0096D6]/20">
              {f} <X size={11} />
            </button>
          ))}

          <div className="ml-auto text-xs text-[#4A5B7A]">
            {total.toLocaleString()} products
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mb-6 bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-5 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-[#4A5B7A] uppercase tracking-wider mb-2 block">Category</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map(c => (
                      <button key={c} onClick={() => setCategory(category === c ? '' : c)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${category === c ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/10' : 'border-[#1E2A4A] text-[#8899BB] hover:border-[#0096D6]/40'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-[#4A5B7A] uppercase tracking-wider mb-2 block">Lifecycle</label>
                  <div className="flex flex-wrap gap-1.5">
                    {LIFECYCLES.map(l => (
                      <button key={l} onClick={() => setLifecycle(lifecycle === l ? '' : l)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${lifecycle === l ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/10' : 'border-[#1E2A4A] text-[#8899BB] hover:border-[#0096D6]/40'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-[#4A5B7A] uppercase tracking-wider mb-2 block">Series</label>
                  <div className="flex flex-wrap gap-1.5">
                    {SERIES.map(s => (
                      <button key={s} onClick={() => setSeries(series === s ? '' : s)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${series === s ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/10' : 'border-[#1E2A4A] text-[#8899BB] hover:border-[#0096D6]/40'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product grid */}
        {loading && products.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-5 h-48 shimmer-bg" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 text-[#4A5B7A]">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-lg font-medium text-[#8899BB]">No products found</p>
            <p className="text-sm mt-1">Try adjusting your filters or search query</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i % 24} />)}
          </div>
        )}

        {/* Load more */}
        {products.length < total && !loading && (
          <div className="flex justify-center mt-10">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setOffset(products.length)}
              className="px-8 py-3 bg-[#0096D6]/10 border border-[#0096D6]/30 text-[#0096D6] rounded-xl text-sm font-medium hover:bg-[#0096D6]/20 transition-all"
            >
              Load more ({total - products.length} remaining)
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
