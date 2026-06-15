'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Zap, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/types';
import { lifecycleBadgeClass, categoryIcon } from '@/lib/utils';

export default function SearchBar({ onSearch }: { onSearch?: (q: string) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try { setResults(await api.products.autocomplete(query)); }
      catch { setResults([]); }
      finally { setLoading(false); }
    }, 220);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelect = (sku: string) => {
    setQuery(''); setResults([]); setFocused(false);
    router.push(`/product/${sku}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
    setResults([]); setFocused(false);
  };

  const showDropdown = focused && results.length > 0;

  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSearch}>
        <motion.div
          animate={focused ? { scale: 1.005 } : { scale: 1 }}
          className={`relative flex items-center rounded-2xl overflow-hidden transition-all duration-300 ${
            focused
              ? 'ring-2 ring-[#0096D6]/40 shadow-[0_0_40px_rgba(0,150,214,0.15)]'
              : 'shadow-[0_0_0_1px_rgba(26,39,68,0.8)]'
          }`}
          style={{ background: 'rgba(13, 21, 38, 0.9)', backdropFilter: 'blur(20px)' }}
        >
          <div className={`pl-4 transition-colors ${focused ? 'text-[#0096D6]' : 'text-[#2A3B5A]'}`}>
            <Search size={16} />
          </div>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Search products, SKUs, part numbers..."
            className="flex-1 px-3 py-3.5 bg-transparent text-[#C8D5E8] placeholder-[#2A3B5A] outline-none text-sm"
          />

          {loading && (
            <div className="pr-3">
              <div className="w-4 h-4 border-2 border-[#0096D6] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {query && !loading && (
            <button
              type="button"
              onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
              className="pr-2 text-[#2A3B5A] hover:text-[#4A5B7A] transition-colors"
            >
              <X size={14} />
            </button>
          )}

          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mr-2 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
            style={{ background: 'linear-gradient(135deg, #0096D6, #00C8FF)', color: 'white' }}
          >
            Search <ArrowRight size={12} />
          </motion.button>
        </motion.div>
      </form>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-50 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
            style={{ background: 'rgba(10, 17, 32, 0.97)', backdropFilter: 'blur(20px)', border: '1px solid rgba(26, 39, 68, 0.8)' }}
          >
            <div className="px-3 py-2 border-b border-[#1A2744]">
              <p className="text-[10px] text-[#2A3B5A] uppercase tracking-widest font-semibold">{results.length} results</p>
            </div>
            {results.map((p, i) => (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => handleSelect(p.sku)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#0096D6]/6 transition-colors text-left border-b border-[#1A2744]/50 last:border-0 group"
              >
                <span className="text-lg flex-shrink-0">{categoryIcon(p.category)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#C8D5E8] font-medium truncate group-hover:text-white transition-colors">{p.name}</p>
                  <p className="text-[10px] text-[#2A3B5A] font-mono">{p.sku}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {(p as Product & { is_ai_pc?: number }).is_ai_pc === 1 && <Zap size={11} className="text-[#00C8FF]" />}
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full border ${lifecycleBadgeClass(p.lifecycle_status as string)}`}>
                    {p.lifecycle_status}
                  </span>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
