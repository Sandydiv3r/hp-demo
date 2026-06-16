'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { api } from '@/lib/api';
import type { Stats } from '@/types';

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const end = value;
    const duration = 1200;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, value]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
}

export default function StatsBar() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.stats.get().then(setStats).catch(() => {});
  }, []);

  if (!stats) return (
    <div className="border-y border-[#1E2F50] bg-[#0A1220]/70 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center overflow-x-auto">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3 border-r border-[#1E2F50] last:border-r-0 flex-shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-[#1A2744]" />
              <div>
                <div className="h-2.5 w-16 shimmer-bg rounded mb-1" />
                <div className="h-4 w-8 shimmer-bg rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const items = [
    { label: 'Total Products', value: stats.total, color: '#0096D6', glow: 'rgba(0, 150, 214, 0.5)' },
    { label: 'Active', value: stats.active, color: '#10B981', glow: 'rgba(16, 185, 129, 0.5)' },
    { label: 'End of Sale', value: stats.endOfSale, color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.5)' },
    { label: 'Discontinued', value: stats.discontinued, color: '#64748B', glow: 'rgba(100, 116, 139, 0.4)' },
    { label: 'AI PC', value: stats.aiPc, color: '#00C8FF', glow: 'rgba(0, 200, 255, 0.5)' },
  ];

  return (
    <div className="border-y border-[#1E2F50] bg-[#0A1220]/70 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center overflow-x-auto">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="flex items-center gap-3 px-5 py-3.5 border-r border-[#1E2F50] last:border-r-0 flex-shrink-0 group cursor-default"
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0 transition-all duration-300 group-hover:scale-125"
                style={{ background: item.color, boxShadow: `0 0 6px ${item.glow}` }}
              />
              <div>
                <p className="text-[10px] text-[#5A728A] uppercase tracking-wider">{item.label}</p>
                <p className="text-base font-bold leading-tight" style={{ color: item.color }}>
                  <AnimatedNumber value={item.value} />
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
