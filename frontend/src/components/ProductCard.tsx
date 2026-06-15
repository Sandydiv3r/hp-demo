'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ChevronRight } from 'lucide-react';
import type { Product } from '@/types';
import { lifecycleBadgeClass, categoryIcon } from '@/lib/utils';

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
    >
      <Link href={`/product/${product.sku}`}>
        <div className="group relative bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-5 card-hover cursor-pointer h-full flex flex-col">
          {/* AI PC badge */}
          {product.is_ai_pc === 1 && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-gradient-to-r from-[#0096D6]/20 to-[#00C8FF]/20 border border-[#00C8FF]/30 rounded-full px-2 py-0.5">
              <Zap size={10} className="text-[#00C8FF]" />
              <span className="text-[10px] font-bold text-[#00C8FF] tracking-wider">AI PC</span>
            </div>
          )}

          {/* Category icon + series */}
          <div className="flex items-start gap-3 mb-3">
            <div className="text-2xl">{categoryIcon(product.category)}</div>
            <div>
              <p className="text-xs text-[#4A5B7A] font-medium uppercase tracking-wider">{product.series}</p>
              <p className="text-xs text-[#4A5B7A]">{product.category} · {product.release_year}</p>
            </div>
          </div>

          {/* Name */}
          <h3 className="font-semibold text-[#E8EDF5] text-sm leading-snug mb-3 group-hover:text-white transition-colors flex-1">
            {product.name}
          </h3>

          {/* SKU */}
          <p className="font-mono text-xs text-[#4A5B7A] mb-3 truncate">{product.sku}</p>

          {/* Lifecycle badge */}
          <div className="flex items-center justify-between">
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${lifecycleBadgeClass(product.lifecycle_status)}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {product.lifecycle_status}
            </span>
            <ChevronRight size={14} className="text-[#1E2A4A] group-hover:text-[#0096D6] group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
