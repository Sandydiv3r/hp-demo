'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, BarChart2, AlertTriangle, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';
import Papa from 'papaparse';
import { api, type FleetResult, type FleetSummary } from '@/lib/api';
import { lifecycleBadgeClass } from '@/lib/utils';

export default function FleetPage() {
  const [identifiers, setIdentifiers] = useState('');
  const [results, setResults] = useState<FleetResult[]>([]);
  const [summary, setSummary] = useState<FleetSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const analyze = async (ids: string[]) => {
    setLoading(true); setError(''); setResults([]); setSummary(null);
    try {
      const data = await api.fleet.analyze(ids);
      setResults(data.results);
      setSummary(data.summary);
    } catch {
      setError('Failed to analyze fleet. Check your connection.');
    } finally { setLoading(false); }
  };

  const handleManual = () => {
    const ids = identifiers.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    if (ids.length === 0) return setError('Enter at least one SKU or part number');
    analyze(ids);
  };

  const handleCSV = (file: File) => {
    Papa.parse(file, {
      complete: (result) => {
        const ids: string[] = [];
        result.data.forEach((row: unknown) => {
          if (Array.isArray(row)) ids.push(...row.map(String).filter(Boolean));
          else if (typeof row === 'object' && row !== null) ids.push(...Object.values(row).map(String).filter(Boolean));
        });
        if (ids.length) analyze(Array.from(new Set(ids)));
        else setError('No identifiers found in CSV');
      },
      error: () => setError('Failed to parse CSV file'),
    });
  };

  const lifecyclePercent = (val: number) => summary ? Math.round((val / summary.found) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <BarChart2 size={20} className="text-[#0096D6]" />
          <h1 className="text-2xl font-bold text-[#E8EDF5]">Fleet Analysis</h1>
        </div>
        <p className="text-[#4A5B7A] text-sm mb-8">
          Upload a CSV or paste SKUs/part numbers to get a lifecycle report for your fleet.
        </p>
      </motion.div>

      {/* Input area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
          className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-[#E8EDF5] mb-4">Paste identifiers</h2>
          <textarea
            value={identifiers}
            onChange={e => setIdentifiers(e.target.value)}
            placeholder={"EB-840-G11\nPB-440-G12\n9C9F5UA\nOmens..."}
            rows={8}
            className="w-full bg-[#141C35] border border-[#1E2A4A] rounded-xl p-3 text-sm text-[#E8EDF5] font-mono placeholder-[#4A5B7A] outline-none focus:border-[#0096D6] resize-none"
          />
          <p className="text-xs text-[#4A5B7A] mb-3">One per line, or comma-separated</p>
          <motion.button
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            onClick={handleManual} disabled={loading}
            className="w-full py-3 bg-[#0096D6] text-white rounded-xl text-sm font-medium hover:bg-[#007BB5] transition-colors disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Analyze Fleet'}
          </motion.button>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-[#E8EDF5] mb-4">Upload CSV</h2>
          <div
            className="border-2 border-dashed border-[#1E2A4A] rounded-xl p-8 text-center cursor-pointer hover:border-[#0096D6]/50 transition-colors"
            onClick={() => fileRef.current?.click()}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleCSV(f); }}
            onDragOver={e => e.preventDefault()}
          >
            <Upload size={32} className="mx-auto mb-3 text-[#4A5B7A]" />
            <p className="text-sm text-[#8899BB] font-medium">Drop CSV here or click to browse</p>
            <p className="text-xs text-[#4A5B7A] mt-1">Column with SKUs or part numbers will be detected automatically</p>
          </div>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleCSV(f); }} />

          {/* Example */}
          <div className="mt-4 p-3 bg-[#141C35] rounded-lg">
            <p className="text-xs text-[#4A5B7A] font-mono">Example CSV:
              {'\n'}SKU
              {'\n'}EB-840-G11
              {'\n'}OMEN-16-2024
              {'\n'}OB-X-14-2024
            </p>
          </div>
        </motion.div>
      </div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm mb-6">
          {error}
        </motion.div>
      )}

      {/* Results */}
      <AnimatePresence>
        {summary && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Total', value: summary.total, icon: BarChart2, color: '#0096D6' },
                { label: 'Active', value: summary.active, icon: CheckCircle, color: '#10B981' },
                { label: 'End of Sale', value: summary.endOfSale, icon: Clock, color: '#F59E0B' },
                { label: 'Discontinued', value: summary.discontinued, icon: XCircle, color: '#64748B' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-4">
                  <Icon size={16} style={{ color }} className="mb-2" />
                  <p className="text-2xl font-bold" style={{ color }}>{value}</p>
                  <p className="text-xs text-[#4A5B7A]">{label}</p>
                </div>
              ))}
            </div>

            {/* Risk bar */}
            <div className="bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-5 mb-6">
              <p className="text-xs text-[#4A5B7A] mb-3">Lifecycle Distribution</p>
              <div className="flex h-4 rounded-full overflow-hidden gap-0.5">
                {summary.active > 0 && <div className="bg-emerald-500 transition-all" style={{ width: `${lifecyclePercent(summary.active)}%` }} title={`Active: ${summary.active}`} />}
                {summary.endOfSale > 0 && <div className="bg-amber-500" style={{ width: `${lifecyclePercent(summary.endOfSale)}%` }} />}
                {summary.endOfSupport > 0 && <div className="bg-orange-500" style={{ width: `${lifecyclePercent(summary.endOfSupport)}%` }} />}
                {summary.discontinued > 0 && <div className="bg-slate-600" style={{ width: `${lifecyclePercent(summary.discontinued)}%` }} />}
                {summary.notFound > 0 && <div className="bg-red-500/50" style={{ width: `${Math.round((summary.notFound / summary.total) * 100)}%` }} />}
              </div>
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-[#4A5B7A]">
                <span>🟢 {summary.active} Active</span>
                <span>🟡 {summary.endOfSale} EOS</span>
                <span>🟠 {summary.endOfSupport} EOSupport</span>
                <span>⚫ {summary.discontinued} Discontinued</span>
                {summary.notFound > 0 && <span className="text-red-400">❌ {summary.notFound} Not Found</span>}
              </div>
            </div>

            {/* Result table */}
            <div className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1E2A4A]">
                    <th className="text-left text-xs text-[#4A5B7A] px-5 py-3">Identifier</th>
                    <th className="text-left text-xs text-[#4A5B7A] px-4 py-3">Product</th>
                    <th className="text-left text-xs text-[#4A5B7A] px-4 py-3">Series</th>
                    <th className="text-left text-xs text-[#4A5B7A] px-4 py-3">Status</th>
                    <th className="text-left text-xs text-[#4A5B7A] px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={r.identifier} className={`border-b border-[#1E2A4A] ${i % 2 === 0 ? '' : 'bg-[#141C35]/30'}`}>
                      <td className="px-5 py-3 font-mono text-xs text-[#8899BB]">{r.identifier}</td>
                      <td className="px-4 py-3">
                        {r.found ? (
                          <div>
                            <p className="text-xs text-[#E8EDF5] font-medium">{r.name}</p>
                            {r.is_ai_pc === 1 && <span className="flex items-center gap-0.5 text-[#00C8FF] text-xs"><Zap size={10} /> AI PC</span>}
                          </div>
                        ) : (
                          <span className="flex items-center gap-1 text-red-400 text-xs"><AlertTriangle size={11} /> Not found</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#8899BB]">{r.series || '—'}</td>
                      <td className="px-4 py-3">
                        {r.lifecycle_status && (
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${lifecycleBadgeClass(r.lifecycle_status)}`}>
                            {r.lifecycle_status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {r.successor ? (
                          <a href={`/product/${r.successor.sku}`} className="text-[#0096D6] hover:underline">
                            Upgrade → {r.successor.name.split(' ').slice(0, 3).join(' ')}
                          </a>
                        ) : r.lifecycle_status === 'Active' ? (
                          <span className="text-emerald-400">No action needed</span>
                        ) : r.found ? (
                          <span className="text-amber-400">No known successor</span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
