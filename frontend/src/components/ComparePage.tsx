'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, GitCompare, Zap } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/types';
import { lifecycleBadgeClass, categoryIcon } from '@/lib/utils';
import SearchBar from './SearchBar';

export default function ComparePage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<(Product | null)[]>([null, null]);
  const [loading, setLoading] = useState(false);

  const loadProduct = useCallback(async (sku: string, index: number) => {
    if (!sku) return;
    setLoading(true);
    try {
      const p = await api.products.getBySku(sku);
      setProducts(prev => { const next = [...prev]; next[index] = p; return next; });
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const a = searchParams.get('a');
    const b = searchParams.get('b');
    if (a) loadProduct(a, 0);
    if (b) loadProduct(b, 1);
  }, [searchParams, loadProduct]);

  const addSlot = () => { if (products.length < 3) setProducts(p => [...p, null]); };
  const removeSlot = (i: number) => setProducts(p => p.filter((_, idx) => idx !== i));

  const allSpecKeys = Array.from(new Set(
    products.flatMap(p => (p?.specs as Array<{ spec_key: string; spec_value: string }> || []).map(s => s.spec_key))
  ));

  const getSpec = (product: Product | null, key: string) => {
    if (!product) return null;
    const specs = product.specs as Array<{ spec_key: string; spec_value: string }> | undefined;
    return specs?.find(s => s.spec_key === key)?.spec_value ?? '—';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <GitCompare size={20} className="text-[#0096D6]" />
          <h1 className="text-2xl font-bold text-[#E8EDF5]">Compare Products</h1>
        </div>
        <p className="text-[#4A5B7A] text-sm mb-8">Select up to 3 products to compare side-by-side</p>
      </motion.div>

      {/* Product selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {products.map((product, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}>
            <div className="bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-4 relative">
              {products.length > 2 && (
                <button onClick={() => removeSlot(i)} className="absolute top-3 right-3 text-[#4A5B7A] hover:text-red-400 transition-colors">
                  <X size={14} />
                </button>
              )}
              <p className="text-xs text-[#4A5B7A] mb-3">Product {i + 1}</p>
              {product ? (
                <div>
                  <div className="flex items-start gap-2 mb-3">
                    <span className="text-xl">{categoryIcon(product.category)}</span>
                    <div>
                      <p className="text-xs text-[#4A5B7A]">{product.series}</p>
                      <p className="text-sm font-semibold text-[#E8EDF5] leading-tight">{product.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${lifecycleBadgeClass(product.lifecycle_status)}`}>
                      {product.lifecycle_status}
                    </span>
                    {product.is_ai_pc === 1 && (
                      <span className="flex items-center gap-1 text-[#00C8FF] text-xs">
                        <Zap size={10} /> AI PC
                      </span>
                    )}
                    <button onClick={() => setProducts(p => { const n = [...p]; n[i] = null; return n; })} className="text-xs text-[#4A5B7A] hover:text-red-400">
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <SearchBar onSearch={async (q) => {
                  if (!q) return;
                  try {
                    const data = await api.products.search({ q, limit: '1' });
                    if (data.products[0]) {
                      const full = await api.products.getBySku(data.products[0].sku);
                      setProducts(prev => { const next = [...prev]; next[i] = full; return next; });
                    }
                  } catch {}
                }} />
              )}
            </div>
          </motion.div>
        ))}
        {products.length < 3 && (
          <button onClick={addSlot} className="border-2 border-dashed border-[#1E2A4A] rounded-xl p-4 flex items-center justify-center gap-2 text-[#4A5B7A] hover:border-[#0096D6] hover:text-[#0096D6] transition-all min-h-[120px]">
            <Plus size={16} /> Add Product
          </button>
        )}
      </div>

      {/* Comparison table */}
      <AnimatePresence>
        {products.some(Boolean) && allSpecKeys.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#1E2A4A]">
                    <th className="text-left text-xs text-[#4A5B7A] px-6 py-4 w-48">Specification</th>
                    {products.map((p, i) => (
                      <th key={i} className="text-left text-xs text-[#E8EDF5] px-4 py-4 font-semibold">
                        {p ? p.name : `— Product ${i + 1} —`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allSpecKeys.map((key, i) => (
                    <tr key={key} className={`border-b border-[#1E2A4A] ${i % 2 === 0 ? '' : 'bg-[#141C35]/30'}`}>
                      <td className="text-xs text-[#4A5B7A] px-6 py-3">{key}</td>
                      {products.map((p, j) => (
                        <td key={j} className="text-xs text-[#E8EDF5] px-4 py-3 font-medium">
                          {getSpec(p, key)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-[#0096D6] border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
