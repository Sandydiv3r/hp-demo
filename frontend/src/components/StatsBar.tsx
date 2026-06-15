'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';
import type { Stats } from '@/types';

export default function StatsBar() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.stats.get().then(setStats).catch(() => {});
  }, []);

  if (!stats) return null;

  const items = [
    { label: 'Total Products', value: stats.total, color: '#0096D6' },
    { label: 'Active', value: stats.active, color: '#10B981' },
    { label: 'End of Sale', value: stats.endOfSale, color: '#F59E0B' },
    { label: 'Discontinued', value: stats.discontinued, color: '#64748B' },
    { label: 'AI PC', value: stats.aiPc, color: '#00C8FF' },
  ];

  return (
    <div className="border-b border-[#1E2A4A] bg-[#0F1629]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-0 overflow-x-auto">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3 px-5 py-3 border-r border-[#1E2A4A] last:border-r-0 flex-shrink-0"
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.color }} />
              <div>
                <p className="text-xs text-[#4A5B7A]">{item.label}</p>
                <p className="text-sm font-bold" style={{ color: item.color }}>{item.value.toLocaleString()}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
