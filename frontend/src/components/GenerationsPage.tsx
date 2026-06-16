'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { GitBranch, Cpu, ChevronRight, Zap, Clock, XCircle, AlertCircle } from 'lucide-react';

interface ProductNode {
  id: number;
  name: string;
  sku: string;
  series: string | null;
  category: string | null;
  release_year: number | null;
  lifecycle_status: string;
  is_ai_pc: number;
  generation_tier: string | null;
  successor: ProductNode | null;
}

interface Family {
  key: string;
  label: string;
  color: string;
  chains: ProductNode[];
}

const lifecycleMeta: Record<string, { label: string; icon: typeof Zap; cls: string }> = {
  'Active':          { label: 'Active',        icon: Zap,        cls: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  'End of Sale':     { label: 'End of Sale',   icon: Clock,      cls: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  'End of Support':  { label: 'End of Support',icon: AlertCircle,cls: 'text-orange-400 bg-orange-400/10 border-orange-400/20' },
  'Discontinued':    { label: 'Discontinued',  icon: XCircle,    cls: 'text-red-400 bg-red-400/10 border-red-400/20' },
};

function NodeCard({ node, color, depth = 0 }: { node: ProductNode; color: string; depth?: number }) {
  const meta = lifecycleMeta[node.lifecycle_status] ?? lifecycleMeta['Active'];
  const Icon = meta.icon;
  return (
    <div className="flex items-start gap-0">
      {depth > 0 && (
        <div className="flex flex-col items-center mr-0 mt-5">
          <div className="w-8 border-t-2 border-dashed" style={{ borderColor: `${color}40` }} />
        </div>
      )}
      <div className="flex flex-col items-start">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: depth * 0.06 }}
          className="relative rounded-2xl border p-3 min-w-[220px] max-w-[260px] cursor-pointer group transition-all duration-200"
          style={{ background: `rgba(13,21,38,0.85)`, borderColor: node.lifecycle_status === 'Active' ? `${color}40` : '#1A2744' }}
          whileHover={{ scale: 1.02, borderColor: color }}
        >
          {node.lifecycle_status === 'Active' && (
            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ boxShadow: `0 0 18px ${color}30` }} />
          )}
          <Link href={`/product/${node.sku}`}>
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-[#C8D5E8] leading-tight group-hover:text-white transition-colors line-clamp-2">
                  {node.name}
                </p>
                {node.is_ai_pc === 1 && (
                  <span className="shrink-0 text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ background: `${color}20`, color }}>AI</span>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full border font-semibold ${meta.cls}`}>
                  <Icon size={8} />
                  {meta.label}
                </span>
                {node.release_year && (
                  <span className="text-[9px] text-[#3A5070] font-mono">{node.release_year}</span>
                )}
              </div>
              <p className="text-[9px] font-mono text-[#2A3B5A]">{node.sku}</p>
            </div>
          </Link>
        </motion.div>

        {node.successor && (
          <div className="flex items-start mt-0">
            <div className="flex flex-col items-center ml-8 mr-0">
              <div className="w-px h-4 border-l-2 border-dashed" style={{ borderColor: `${color}40` }} />
              <ChevronRight size={10} style={{ color: `${color}80` }} className="-ml-[5px] -mt-1" />
            </div>
            <div className="mt-4">
              <NodeCard node={node.successor} color={color} depth={depth + 1} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChainGroup({ chains, color }: { chains: ProductNode[]; color: string }) {
  return (
    <div className="flex flex-wrap gap-8 items-start">
      {chains.map((chain, i) => (
        <div key={chain.sku ?? i} className="flex flex-col">
          <NodeCard node={chain} color={color} depth={0} />
        </div>
      ))}
    </div>
  );
}

export default function GenerationsPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/generations').then(r => r.json()).then(d => {
      setFamilies(d);
      if (d.length > 0) setActive(d[0].key);
    }).finally(() => setLoading(false));
  }, []);

  const current = families.find(f => f.key === active);

  return (
    <div className="min-h-screen pt-8 pb-20 px-4 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#0096D6,#00C8FF)' }}>
            <GitBranch size={14} className="text-white" />
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            <span className="gradient-text">Generational</span>
            <span className="text-[#E8EDF5]"> Lineage</span>
          </h1>
        </div>
        <p className="text-sm text-[#3A5070] max-w-2xl">
          Track how HP product families evolved across generations — from Spectre and Dragonfly to OmniBook and EliteBook Ultra.
        </p>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-[#0096D6] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex gap-6">
          {/* Sidebar family tabs */}
          <div className="shrink-0 w-44 space-y-1">
            {families.map(fam => (
              <button
                key={fam.key}
                onClick={() => setActive(fam.key)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                  active === fam.key
                    ? 'text-white border-opacity-40'
                    : 'text-[#3A5070] border-transparent hover:text-[#C8D5E8]'
                }`}
                style={active === fam.key ? { background: `${fam.color}18`, borderColor: `${fam.color}40`, color: fam.color } : {}}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: fam.color }} />
                  {fam.label}
                </div>
              </button>
            ))}
          </div>

          {/* Main tree area */}
          <div className="flex-1 min-w-0">
            {current && (
              <motion.div
                key={current.key}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-3 h-3 rounded-full" style={{ background: current.color }} />
                  <h2 className="text-base font-bold text-[#C8D5E8]">{current.label} Family</h2>
                  <div className="flex items-center gap-1 text-[10px] text-[#2A3B5A] ml-2">
                    <Cpu size={9} />
                    <span>{current.chains.length} lineage{current.chains.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-[#1A2744] overflow-x-auto" style={{ background: 'rgba(13,21,38,0.4)' }}>
                  {current.chains.length === 0 ? (
                    <p className="text-sm text-[#3A5070]">No lineage data found for this family.</p>
                  ) : (
                    <ChainGroup chains={current.chains} color={current.color} />
                  )}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-3 mt-4">
                  {Object.entries(lifecycleMeta).map(([status, meta]) => {
                    const I = meta.icon;
                    return (
                      <div key={status} className={`flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-full border ${meta.cls}`}>
                        <I size={9} />
                        {meta.label}
                      </div>
                    );
                  })}
                  <div className="flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-full border" style={{ color: current.color, background: `${current.color}15`, borderColor: `${current.color}30` }}>
                    <Cpu size={9} />
                    AI PC
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
