'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Zap, ChevronRight, GitBranch, Download, Copy, Check, Package, Share2, Home } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/types';
import { lifecycleBadgeClass, lifecycleDotColor, categoryIcon } from '@/lib/utils';

export default function ProductDetail({ sku }: { sku: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState('');
  const router = useRouter();

  useEffect(() => {
    api.products.getBySku(sku)
      .then(setProduct)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [sku]);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 1500);
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="h-8 w-48 shimmer-bg rounded mb-8" />
      <div className="grid grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 shimmer-bg rounded-xl" />)}
      </div>
    </div>
  );

  if (error || !product) return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <div className="text-5xl mb-4">🔍</div>
      <h2 className="text-xl font-bold text-[#E8EDF5] mb-2">Product not found</h2>
      <p className="text-[#4A5B7A] mb-6">SKU: <span className="font-mono text-[#0096D6]">{sku}</span></p>
      <button onClick={() => router.back()} className="flex items-center gap-2 text-[#0096D6] hover:underline">
        <ArrowLeft size={16} /> Go back
      </button>
    </div>
  );

  const specs: Array<{ spec_key: string; spec_value: string }> = Array.isArray(product.specs) ? product.specs as never : [];
  const firmware: Array<{ version: string; release_date: string; notes: string }> = Array.isArray(product.firmware) ? product.firmware as never : [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-xs text-[#3A5070] mb-6 flex-wrap">
        <Link href="/" className="flex items-center gap-1 hover:text-[#E8EDF5] transition-colors"><Home size={12} /> Products</Link>
        <ChevronRight size={10} className="text-[#1A2744]" />
        <span className="text-[#4A5B7A]">{product?.series ?? 'Product'}</span>
        <ChevronRight size={10} className="text-[#1A2744]" />
        <span className="text-[#E8EDF5] truncate max-w-[180px]">{product?.name ?? sku}</span>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => router.back()} className="flex items-center gap-1 text-[#3A5070] hover:text-[#E8EDF5] transition-colors">
            <ArrowLeft size={12} /> Back
          </button>
          <button
            onClick={() => { navigator.clipboard.writeText(window.location.href); copy(window.location.href, 'share'); }}
            className="flex items-center gap-1 text-[#3A5070] hover:text-[#0096D6] transition-colors"
            title="Copy link"
          >
            {copied === 'share' ? <Check size={12} className="text-emerald-400" /> : <Share2 size={12} />}
            {copied === 'share' ? 'Copied!' : 'Share'}
          </button>
        </div>
      </motion.div>

      {/* Header card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-6 mb-6"
      >
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-start gap-4">
            <div className="text-4xl">{categoryIcon(product.category)}</div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-[#4A5B7A] uppercase tracking-wider">{product.series}</span>
                {product.generation_tier && (
                  <span className="text-xs bg-[#0096D6]/10 text-[#0096D6] border border-[#0096D6]/30 px-2 py-0.5 rounded-full font-mono">
                    Tier {product.generation_tier}
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold text-[#E8EDF5] mb-2">{product.name}</h1>
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${lifecycleBadgeClass(product.lifecycle_status)}`}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse-slow" style={{ background: lifecycleDotColor(product.lifecycle_status) }} />
                  {product.lifecycle_status}
                </span>
                {product.is_ai_pc === 1 && (
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-[#0096D6]/20 to-[#00C8FF]/20 border border-[#00C8FF]/30 text-[#00C8FF] px-3 py-1.5 rounded-full text-xs font-bold">
                    <Zap size={11} /> AI PC · Copilot+
                  </span>
                )}
                <span className="text-xs text-[#4A5B7A]">{product.category} · {product.release_year}</span>
              </div>
            </div>
          </div>
          {/* Copy buttons */}
          <div className="flex flex-col gap-2 text-right">
            {product.sku && (
              <button onClick={() => copy(product.sku, 'sku')} className="flex items-center gap-2 font-mono text-xs text-[#4A5B7A] hover:text-[#0096D6] transition-colors">
                {copied === 'sku' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                {product.sku}
              </button>
            )}
            {product.part_number && (
              <button onClick={() => copy(product.part_number!, 'pn')} className="flex items-center gap-2 font-mono text-xs text-[#4A5B7A] hover:text-[#0096D6] transition-colors">
                {copied === 'pn' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                {product.part_number}
              </button>
            )}
          </div>
        </div>

        {product.description && (
          <p className="mt-4 text-sm text-[#8899BB] border-t border-[#1E2A4A] pt-4">{product.description}</p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: specs + firmware */}
        <div className="lg:col-span-2 space-y-6">
          {/* Specs */}
          {specs.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-[#E8EDF5] mb-4 flex items-center gap-2">
                <Package size={15} className="text-[#0096D6]" /> Technical Specifications
              </h2>
              <div className="divide-y divide-[#1E2A4A]">
                {specs.map((s) => (
                  <div key={s.spec_key} className="flex items-baseline justify-between py-2.5 gap-4">
                    <span className="text-xs text-[#4A5B7A] flex-shrink-0 w-32">{s.spec_key}</span>
                    <span className="text-xs text-[#E8EDF5] font-medium text-right">{s.spec_value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Firmware */}
          {firmware.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-[#E8EDF5] mb-4 flex items-center gap-2">
                <Download size={15} className="text-[#0096D6]" /> Firmware History
              </h2>
              <div className="space-y-3">
                {firmware.map((fw, i) => (
                  <div key={fw.version} className={`flex items-start gap-3 p-3 rounded-lg ${i === 0 ? 'bg-[#0096D6]/5 border border-[#0096D6]/20' : 'bg-[#141C35]'}`}>
                    <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${i === 0 ? 'bg-[#0096D6]' : 'bg-[#1E2A4A]'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#E8EDF5]">{fw.version}</span>
                        {i === 0 && <span className="text-xs bg-[#0096D6]/20 text-[#0096D6] px-1.5 py-0.5 rounded">Latest</span>}
                        {fw.release_date && <span className="text-xs text-[#4A5B7A]">{fw.release_date}</span>}
                      </div>
                      {fw.notes && <p className="text-xs text-[#8899BB] mt-1">{fw.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {specs.length === 0 && firmware.length === 0 && (
            <div className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-8 text-center text-[#4A5B7A]">
              <Package size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No detailed specs available for this product</p>
            </div>
          )}
        </div>

        {/* Right column: generation tree */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-[#E8EDF5] mb-4 flex items-center gap-2">
              <GitBranch size={15} className="text-[#0096D6]" /> Generation Family
            </h2>
            <div className="space-y-2">
              {product.predecessor && (
                <Link href={`/product/${product.predecessor.sku}`}>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-[#141C35] hover:bg-[#1A2240] border border-[#1E2A4A] transition-colors group">
                    <div className="w-7 h-7 rounded-lg bg-[#1E2A4A] flex items-center justify-center text-xs">⬆</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#4A5B7A]">Previous Generation</p>
                      <p className="text-xs font-medium text-[#E8EDF5] truncate">{product.predecessor.name}</p>
                    </div>
                    <ChevronRight size={14} className="text-[#4A5B7A] group-hover:text-[#0096D6] transition-colors" />
                  </div>
                </Link>
              )}

              {/* Current */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0096D6]/10 border border-[#0096D6]/30">
                <div className="w-7 h-7 rounded-lg bg-[#0096D6] flex items-center justify-center text-xs">●</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#0096D6]">This Product</p>
                  <p className="text-xs font-medium text-[#E8EDF5] truncate">{product.name}</p>
                </div>
              </div>

              {product.successor && (
                <Link href={`/product/${product.successor.sku}`}>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-[#141C35] hover:bg-[#1A2240] border border-[#1E2A4A] transition-colors group">
                    <div className="w-7 h-7 rounded-lg bg-[#10B981]/20 flex items-center justify-center text-xs">⬇</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#4A5B7A]">Successor Model</p>
                      <p className="text-xs font-medium text-[#E8EDF5] truncate">{product.successor.name}</p>
                    </div>
                    <ChevronRight size={14} className="text-[#4A5B7A] group-hover:text-[#0096D6] transition-colors" />
                  </div>
                </Link>
              )}

              {!product.predecessor && !product.successor && (
                <p className="text-xs text-[#4A5B7A] text-center py-2">No related generations on record</p>
              )}
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-4 space-y-2">
            <Link href={`/compare?a=${product.sku}`}>
              <button className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0096D6]/10 border border-[#0096D6]/30 text-[#0096D6] rounded-lg text-sm hover:bg-[#0096D6]/20 transition-all">
                Compare this product
              </button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
