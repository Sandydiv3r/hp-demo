'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ArrowUpRight } from 'lucide-react';
import type { Product } from '@/types';
import { lifecycleBadgeClass, categoryIcon } from '@/lib/utils';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function ProductCard({ product }: { product: Product; index?: number }) {
  return (
    <motion.div variants={cardVariants} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300 }}>
      <Link href={`/product/${product.sku}`}>
        <div className="group relative glass-card rounded-2xl p-5 cursor-pointer h-full flex flex-col overflow-hidden transition-all duration-300 hover:border-[#0096D6]/50 hover:shadow-[0_0_40px_rgba(0,150,214,0.14)]">
          {/* Hover glow overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0096D6]/0 to-[#00C8FF]/0 group-hover:from-[#0096D6]/4 group-hover:to-[#00C8FF]/4 transition-all duration-500 rounded-2xl" />

          {/* AI PC badge */}
          {product.is_ai_pc === 1 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-3 right-3 flex items-center gap-1 bg-gradient-to-r from-[#0096D6]/20 to-[#00C8FF]/20 border border-[#00C8FF]/35 rounded-full px-2 py-0.5 backdrop-blur-sm"
            >
              <Zap size={9} className="text-[#00C8FF]" />
              <span className="text-[9px] font-bold text-[#00C8FF] tracking-widest">AI PC</span>
            </motion.div>
          )}

          {/* Icon + series row */}
          <div className="flex items-start gap-3 mb-3 relative">
            <div className="w-10 h-10 rounded-xl bg-[#142038] border border-[#1E2F50] group-hover:border-[#0096D6]/40 flex items-center justify-center text-xl transition-all duration-300 group-hover:bg-[#0096D6]/8 flex-shrink-0">
              {categoryIcon(product.category)}
            </div>
            <div className="min-w-0 pt-0.5">
              <p className="text-[10px] font-bold text-[#5A80A0] uppercase tracking-widest truncate leading-tight">{product.series}</p>
              <p className="text-[10px] text-[#4A6880] mt-0.5">{product.category} · {product.release_year}</p>
            </div>
          </div>

          {/* Name */}
          <h3 className="font-semibold text-[#C8D5E8] text-sm leading-snug mb-2.5 group-hover:text-white transition-colors flex-1 relative">
            {product.name}
          </h3>

          {/* SKU */}
          <p className="font-mono text-[10px] text-[#3D5470] mb-3 relative group-hover:text-[#5A728A] transition-colors truncate">{product.sku}</p>

          {/* Bottom row */}
          <div className="flex items-center justify-between relative">
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${lifecycleBadgeClass(product.lifecycle_status)}`}>
              <span className="w-1 h-1 rounded-full bg-current" />
              {product.lifecycle_status}
            </span>
            <div className="w-6 h-6 rounded-lg bg-[#142038] border border-[#1E2F50] flex items-center justify-center group-hover:bg-[#0096D6]/12 group-hover:border-[#0096D6]/40 transition-all">
              <ArrowUpRight size={11} className="text-[#4A6080] group-hover:text-[#0096D6] transition-colors" />
            </div>
          </div>

          {/* Bottom edge accent */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#0096D6]/0 to-transparent group-hover:via-[#0096D6]/40 transition-all duration-500" />
        </div>
      </Link>
    </motion.div>
  );
}
