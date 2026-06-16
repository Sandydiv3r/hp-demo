'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X, Zap, TrendingUp } from 'lucide-react';
import SearchBar from './SearchBar';
import ProductCard from './ProductCard';
import StatsBar from './StatsBar';
import { api } from '@/lib/api';
import type { Product } from '@/types';

const CATEGORIES = ['Laptop', '2-in-1', 'Desktop', 'All-in-One', 'Gaming', 'Gaming Desktop', 'Mobile Workstation', 'Monitor', 'Chromebook'];
const LIFECYCLES = ['Active', 'End of Sale', 'End of Support', 'Discontinued'];
const SERIES = ['OmniBook Ultra', 'OmniBook X', 'OmniBook 7', 'OmniBook 5', 'OmniBook 3', 'EliteBook Ultra', 'EliteBook X', 'EliteBook 8', 'EliteBook 6', 'ProBook 4', 'Omen', 'ZBook'];

/* ─── Neural particle canvas ─────────────────────────────────────────── */
function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf: number;
    const resize = () => {
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
    };
    resize();
    window.addEventListener('resize', resize);
    const ctx = canvas.getContext('2d')!;
    interface N { x:number;y:number;vx:number;vy:number;r:number;phase:number }
    const count = 55;
    let nodes: N[] = [];
    const make = () => { nodes = Array.from({length:count},()=>({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, vx:(Math.random()-.5)*.4*dpr, vy:(Math.random()-.5)*.4*dpr, r:(Math.random()*1.2+.6)*dpr, phase:Math.random()*Math.PI*2 })); };
    make();
    const MAX = 170*dpr;
    let t = 0;
    const draw = () => {
      t += .012;
      const W=canvas.width, H=canvas.height;
      ctx.clearRect(0,0,W,H);
      for(const n of nodes){ n.x+=n.vx; n.y+=n.vy; if(n.x<0||n.x>W)n.vx*=-1; if(n.y<0||n.y>H)n.vy*=-1; }
      // edges
      for(let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){
        const dx=nodes[i].x-nodes[j].x, dy=nodes[i].y-nodes[j].y, d=Math.hypot(dx,dy);
        if(d<MAX){ const a=(1-d/MAX)*0.22; ctx.beginPath(); ctx.moveTo(nodes[i].x,nodes[i].y); ctx.lineTo(nodes[j].x,nodes[j].y); ctx.strokeStyle=`rgba(0,170,230,${a})`; ctx.lineWidth=.7; ctx.stroke(); }
      }
      // nodes
      for(const n of nodes){
        const p=.5+.5*Math.sin(t*2.2+n.phase);
        const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r*9);
        g.addColorStop(0,`rgba(0,200,255,${.28*p})`); g.addColorStop(1,'transparent');
        ctx.beginPath(); ctx.arc(n.x,n.y,n.r*9,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
        ctx.beginPath(); ctx.arc(n.x,n.y,n.r*(1+.35*p),0,Math.PI*2);
        ctx.fillStyle=`rgba(120,220,255,${.55+.45*p})`; ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener('resize',resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{opacity:.65}} />;
}

/* ─── Orbital rings ──────────────────────────────────────────────────── */
function OrbitalRings() {
  const rings = [
    { size:640, dur:40, dir:1,  color:'rgba(0,150,214,0.13)',  dot:'#0096D6', delay:0 },
    { size:460, dur:28, dir:-1, color:'rgba(0,200,255,0.10)',  dot:'#00C8FF', delay:0 },
    { size:310, dur:18, dir:1,  color:'rgba(124,58,237,0.14)', dot:'#7C3AED', delay:0 },
    { size:190, dur:12, dir:-1, color:'rgba(0,220,180,0.10)',  dot:'#00DCB4', delay:0 },
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-end pr-[8%] pointer-events-none overflow-hidden">
      {rings.map((r, i) => (
        <motion.div key={i}
          animate={{ rotate: r.dir > 0 ? 360 : -360 }}
          transition={{ duration: r.dur, repeat: Infinity, ease:'linear' }}
          className="absolute rounded-full"
          style={{ width:r.size, height:r.size, border:`1px solid ${r.color}`, boxShadow:`0 0 30px ${r.color} inset` }}
        >
          {/* Glowing satellite dot */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ width:i===0?8:i===1?6:i===2?5:4, height:i===0?8:i===1?6:i===2?5:4, borderRadius:'50%', background:r.dot, boxShadow:`0 0 12px ${r.dot}, 0 0 24px ${r.dot}60` }} />
          {/* Second dot 180° opposite */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2"
            style={{ width:i===0?4:3, height:i===0?4:3, borderRadius:'50%', background:r.dot, opacity:0.5, boxShadow:`0 0 8px ${r.dot}` }} />
        </motion.div>
      ))}
      {/* Central glow core */}
      <div className="absolute rounded-full" style={{ width:60, height:60, background:'radial-gradient(circle, rgba(0,150,214,0.6) 0%, rgba(0,200,255,0.2) 40%, transparent 70%)', filter:'blur(8px)' }} />
    </div>
  );
}

/* ─── 3-D perspective horizon grid ──────────────────────────────────── */
function HorizonGrid() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-[55%] overflow-hidden pointer-events-none"
      style={{ perspective:'350px', perspectiveOrigin:'50% 0%' }}
    >
      <div className="w-[180%] h-full -ml-[40%]"
        style={{
          transform:'rotateX(72deg)', transformOrigin:'50% 0%',
          backgroundImage:`linear-gradient(rgba(0,150,214,0.18) 1px,transparent 1px),linear-gradient(90deg,rgba(0,150,214,0.18) 1px,transparent 1px)`,
          backgroundSize:'70px 70px',
          maskImage:'linear-gradient(to bottom, transparent 0%, black 20%, black 65%, transparent 100%)',
          WebkitMaskImage:'linear-gradient(to bottom, transparent 0%, black 20%, black 65%, transparent 100%)',
        }}
      />
      {/* Horizon glow line */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background:'linear-gradient(90deg,transparent,rgba(0,150,214,0.6) 30%,rgba(0,200,255,0.8) 50%,rgba(0,150,214,0.6) 70%,transparent)', boxShadow:'0 0 20px rgba(0,150,214,0.5)' }} />
    </div>
  );
}

/* ─── Horizontal scan beam ───────────────────────────────────────────── */
function ScanBeam() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="scan-h absolute top-[38%] left-0 w-full h-px"
        style={{ background:'linear-gradient(90deg,transparent,rgba(0,200,255,0.0) 20%,rgba(0,200,255,0.5) 50%,rgba(0,200,255,0.0) 80%,transparent)', boxShadow:'0 0 12px rgba(0,200,255,0.4)' }} />
    </div>
  );
}

/* ─── Hero section ───────────────────────────────────────────────────── */
function HeroSection({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <div className="relative overflow-hidden min-h-[460px] flex items-center" style={{ background:'#070C18' }}>
      {/* Layer 1: neural particle canvas */}
      <NeuralCanvas />

      {/* Layer 2: animated gradient energy blobs */}
      <div className="absolute pointer-events-none overflow-hidden inset-0">
        <div className="blob-1 absolute top-[-10%] left-[-5%] w-[550px] h-[550px] rounded-full opacity-100" style={{background:'radial-gradient(circle, rgba(0,150,214,0.16) 0%, transparent 65%)', filter:'blur(60px)'}} />
        <div className="blob-2 absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full" style={{background:'radial-gradient(circle, rgba(0,200,255,0.12) 0%, transparent 65%)', filter:'blur(70px)'}} />
        <div className="blob-3 absolute bottom-[-20%] left-[30%] w-[500px] h-[500px] rounded-full" style={{background:'radial-gradient(circle, rgba(124,58,237,0.14) 0%, transparent 60%)', filter:'blur(80px)'}} />
        <div className="blob-4 absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full" style={{background:'radial-gradient(circle, rgba(0,220,180,0.08) 0%, transparent 65%)', filter:'blur(90px)'}} />
      </div>

      {/* Layer 3: 3D horizon grid */}
      <HorizonGrid />

      {/* Layer 4: orbital rings (right side) */}
      <OrbitalRings />

      {/* Layer 5: scan beam */}
      <ScanBeam />

      {/* Layer 6: vignette overlay to keep text legible */}
      <div className="absolute inset-0 pointer-events-none" style={{ background:'linear-gradient(to right, rgba(7,12,24,0.80) 0%, rgba(7,12,24,0.50) 55%, rgba(7,12,24,0.05) 100%)' }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background:'linear-gradient(to bottom, rgba(7,12,24,0.6) 0%, transparent 30%, transparent 70%, rgba(7,12,24,0.7) 100%)' }} />

      {/* Layer 7: content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full z-10">
        <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7 }} className="max-w-2xl">

          {/* Badge */}
          <motion.div initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.1, duration:0.4 }}
            className="inline-flex items-center gap-2 mb-5 rounded-full px-3.5 py-1.5 border"
            style={{ background:'rgba(0,150,214,0.1)', borderColor:'rgba(0,150,214,0.3)', backdropFilter:'blur(12px)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#0096D6] status-pulse" />
            <TrendingUp size={11} className="text-[#0096D6]" />
            <span className="text-[10px] font-bold text-[#0096D6] tracking-[0.2em] uppercase">HP Product Universe</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2, duration:0.65 }}
            className="font-black tracking-tight mb-4 leading-[1.05]"
            style={{ fontSize:'clamp(2.4rem,5.5vw,4rem)' }}
          >
            <span className="text-white drop-shadow-lg">Explore Every </span>
            <br className="hidden sm:block" />
            <span className="gradient-text" style={{ filter:'drop-shadow(0 0 30px rgba(0,150,214,0.5))' }}>HP Product</span>
          </motion.h1>

          {/* Sub */}
          <motion.p initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.32, duration:0.5 }}
            className="text-[#7090B0] text-base max-w-lg mb-8 leading-relaxed"
          >
            Lifecycle status, specs, firmware & generation family trees.{' '}
            <span className="text-[#0096D6] font-semibold">109 products</span> across the full HP ecosystem.
          </motion.p>

          {/* Search */}
          <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.42 }}>
            <SearchBar onSearch={onSearch} />
          </motion.div>

          {/* Quick filters */}
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.6 }} className="flex flex-wrap gap-2 mt-5">
            {['OmniBook', 'EliteBook', 'Omen', 'ZBook', 'AI PC'].map(tag => (
              <button key={tag} onClick={() => onSearch(tag)}
                className="text-xs px-3.5 py-1.5 rounded-full border font-medium transition-all"
                style={{ background:'rgba(15,26,46,0.7)', borderColor:'rgba(30,47,80,0.8)', color:'#6080A0', backdropFilter:'blur(8px)' }}
                onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.borderColor='rgba(0,150,214,0.6)';(e.currentTarget as HTMLButtonElement).style.color='#0096D6';}}
                onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.borderColor='rgba(30,47,80,0.8)';(e.currentTarget as HTMLButtonElement).style.color='#6080A0';}}
              >
                {tag}
              </button>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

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

  const activeFilters = [category, lifecycle, series, aiOnly ? 'AI PC only' : ''].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#080E1C]">
      <HeroSection onSearch={setQuery} />
      <StatsBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter toolbar */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium transition-all ${showFilters ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/8' : 'border-[#1E2F50] text-[#6080A0] hover:border-[#0096D6]/40 hover:text-[#E8EDF5]'}`}
          >
            <Filter size={14} />
            Filters
            {activeFilters.length > 0 && (
              <span className="bg-[#0096D6] text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold">{activeFilters.length}</span>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAiOnly(!aiOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-medium transition-all ${aiOnly ? 'border-[#00C8FF]/60 text-[#00C8FF] bg-[#00C8FF]/8' : 'border-[#1E2F50] text-[#6080A0] hover:border-[#00C8FF]/30'}`}
          >
            <Zap size={13} />
            AI PC
          </motion.button>

          <AnimatePresence>
            {activeFilters.map(f => (
              <motion.button
                key={f}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => {
                  if (f === category) setCategory('');
                  else if (f === lifecycle) setLifecycle('');
                  else if (f === series) setSeries('');
                  else if (f === 'AI PC only') setAiOnly(false);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#0096D6]/10 text-[#0096D6] border border-[#0096D6]/25 text-xs hover:bg-[#0096D6]/20 transition-all"
              >
                {f} <X size={10} />
              </motion.button>
            ))}
          </AnimatePresence>

          <div className="ml-auto flex items-center gap-2">
            {!loading && <span className="text-xs text-[#5A7898]">{total.toLocaleString()} results</span>}
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mb-6 glass-card rounded-2xl p-5 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: 'Category', items: CATEGORIES, value: category, set: setCategory },
                  { label: 'Lifecycle', items: LIFECYCLES, value: lifecycle, set: setLifecycle },
                  { label: 'Series', items: SERIES, value: series, set: setSeries },
                ].map(({ label, items, value, set }) => (
                  <div key={label}>
                    <p className="text-[10px] font-bold text-[#6080A0] uppercase tracking-widest mb-2.5">{label}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map(item => (
                        <button key={item} onClick={() => set(value === item ? '' : item)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${value === item ? 'border-[#0096D6] text-[#0096D6] bg-[#0096D6]/8' : 'border-[#1E2F50] text-[#6080A0] hover:border-[#0096D6]/40'}`}>
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product grid */}
        {loading && products.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="h-52 rounded-xl shimmer-bg"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-24 text-center">
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }} className="text-5xl mb-4">🔍</motion.div>
            <p className="text-lg font-semibold text-[#8899BB]">No products found</p>
            <p className="text-sm text-[#6080A0] mt-1">Try different search terms or filters</p>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
          >
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i % 24} />)}
          </motion.div>
        )}

        {/* Load more */}
        {products.length < total && !loading && (
          <div className="flex justify-center mt-12">
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(0, 150, 214, 0.2)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setOffset(products.length)}
              className="px-8 py-3 rounded-xl border border-[#0096D6]/30 text-[#0096D6] text-sm font-medium bg-[#0096D6]/5 hover:bg-[#0096D6]/10 transition-all"
            >
              Load more <span className="text-[#3A5070]">({total - products.length} remaining)</span>
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
