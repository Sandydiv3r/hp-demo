'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/types';
import { lifecycleBadgeClass } from '@/lib/utils';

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
      try {
        const data = await api.products.autocomplete(query);
        setResults(data);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelect = (sku: string) => {
    setQuery(''); setResults([]); setFocused(false);
    router.push(`/product/${sku}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
    setFocused(false);
  };

  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSearch}>
        <div className={`flex items-center bg-[#0F1629] border rounded-xl px-4 py-3 gap-3 transition-all duration-200 ${focused ? 'border-[#0096D6] shadow-[0_0_0_3px_rgba(0,150,214,0.15)]' : 'border-[#1E2A4A]'}`}>
          <Search size={18} className={focused ? 'text-[#0096D6]' : 'text-[#4A5B7A]'} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Search by name, SKU, or part number..."
            className="flex-1 bg-transparent text-[#E8EDF5] placeholder-[#4A5B7A] outline-none text-sm"
          />
          {loading && <div className="w-4 h-4 border-2 border-[#0096D6] border-t-transparent rounded-full animate-spin" />}
          {query && !loading && (
            <button type="button" onClick={() => { setQuery(''); setResults([]); }} className="text-[#4A5B7A] hover:text-white">
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      <AnimatePresence>
        {focused && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#0F1629] border border-[#1E2A4A] rounded-xl overflow-hidden shadow-2xl z-50"
          >
            {results.map((p, i) => (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => handleSelect(p.sku)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#141C35] transition-colors text-left border-b border-[#1E2A4A] last:border-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#E8EDF5] font-medium truncate">{p.name}</p>
                  <p className="text-xs text-[#4A5B7A] font-mono">{p.sku}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${lifecycleBadgeClass(p.lifecycle_status as string)}`}>
                  {p.lifecycle_status}
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
