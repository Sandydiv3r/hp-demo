'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Eye, EyeOff, Settings, BarChart2, Package, FileText, LogOut } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/types';
import { lifecycleBadgeClass } from '@/lib/utils';

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [tab, setTab] = useState<'products' | 'logs' | 'stats'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<Array<{ id: number; username: string; action: string; table_name: string; record_id: number; timestamp: string }>>([]);
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  useEffect(() => {
    const t = sessionStorage.getItem('hp_admin_token');
    if (t) setToken(t);
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true); setLoginError('');
    try {
      const data = await api.auth.login(username, password);
      setToken(data.token);
      sessionStorage.setItem('hp_admin_token', data.token);
    } catch {
      setLoginError('Invalid credentials. Default: admin / hpnav2024');
    } finally { setLoginLoading(false); }
  };

  const logout = () => { setToken(''); sessionStorage.removeItem('hp_admin_token'); };

  useEffect(() => {
    if (!token) return;
    setDataLoading(true);
    if (tab === 'products') {
      api.admin.products({}, token).then(d => setProducts(d.products)).catch(() => {}).finally(() => setDataLoading(false));
    } else if (tab === 'logs') {
      api.admin.logs(token).then(d => setLogs(d.logs)).catch(() => {}).finally(() => setDataLoading(false));
    } else if (tab === 'stats') {
      api.stats.get().then(d => setStats(d as unknown as Record<string, number>)).catch(() => {}).finally(() => setDataLoading(false));
    }
  }, [token, tab]);

  if (!token) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl p-8 w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-[#0096D6] to-[#00C8FF] rounded-2xl flex items-center justify-center">
            <Lock size={24} className="text-white" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-[#E8EDF5] text-center mb-1">Admin Panel</h1>
        <p className="text-xs text-[#4A5B7A] text-center mb-6">HP Navigator Management Console</p>

        <form onSubmit={login} className="space-y-4">
          <div>
            <label className="text-xs text-[#4A5B7A] mb-1 block">Username</label>
            <input value={username} onChange={e => setUsername(e.target.value)}
              className="w-full bg-[#141C35] border border-[#1E2A4A] rounded-xl px-4 py-3 text-sm text-[#E8EDF5] outline-none focus:border-[#0096D6]" />
          </div>
          <div>
            <label className="text-xs text-[#4A5B7A] mb-1 block">Password</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#141C35] border border-[#1E2A4A] rounded-xl px-4 py-3 text-sm text-[#E8EDF5] outline-none focus:border-[#0096D6] pr-10" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5B7A] hover:text-white">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          {loginError && <p className="text-xs text-red-400">{loginError}</p>}
          <motion.button type="submit" disabled={loginLoading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            className="w-full py-3 bg-[#0096D6] text-white rounded-xl text-sm font-medium hover:bg-[#007BB5] transition-colors disabled:opacity-50">
            {loginLoading ? 'Signing in...' : 'Sign In'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Settings size={20} className="text-[#0096D6]" />
          <h1 className="text-2xl font-bold text-[#E8EDF5]">Admin Panel</h1>
        </div>
        <button onClick={logout} className="flex items-center gap-2 text-sm text-[#4A5B7A] hover:text-red-400 transition-colors">
          <LogOut size={15} /> Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-[#1E2A4A]">
        {([['products', Package, 'Products'], ['logs', FileText, 'Edit Log'], ['stats', BarChart2, 'Stats']] as const).map(([id, Icon, label]) => (
          <button key={id} onClick={() => setTab(id as typeof tab)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${tab === id ? 'border-[#0096D6] text-[#0096D6]' : 'border-transparent text-[#4A5B7A] hover:text-[#E8EDF5]'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {dataLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#0096D6] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {tab === 'products' && (
              <div className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[#1E2A4A]">
                    {['Name', 'SKU', 'Series', 'Status', 'AI PC', 'Published'].map(h => (
                      <th key={h} className="text-left text-xs text-[#4A5B7A] px-4 py-3">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {products.map((p, i) => (
                      <tr key={p.id} className={`border-b border-[#1E2A4A] ${i % 2 === 0 ? '' : 'bg-[#141C35]/30'}`}>
                        <td className="px-4 py-2.5 text-xs text-[#E8EDF5] max-w-[200px] truncate">{p.name}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-[#4A5B7A]">{p.sku}</td>
                        <td className="px-4 py-2.5 text-xs text-[#8899BB]">{p.series}</td>
                        <td className="px-4 py-2.5">
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${lifecycleBadgeClass(p.lifecycle_status)}`}>
                            {p.lifecycle_status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[#4A5B7A]">{p.is_ai_pc ? '✓' : '—'}</td>
                        <td className="px-4 py-2.5 text-xs">{p.is_published ? <span className="text-emerald-400">Yes</span> : <span className="text-[#4A5B7A]">No</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'logs' && (
              <div className="bg-[#0F1629] border border-[#1E2A4A] rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-[#1E2A4A]">
                    {['Time', 'User', 'Action', 'Table', 'Record ID'].map(h => (
                      <th key={h} className="text-left text-xs text-[#4A5B7A] px-4 py-3">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr><td colSpan={5} className="text-center text-[#4A5B7A] py-12 text-sm">No edit logs yet</td></tr>
                    ) : logs.map((l, i) => (
                      <tr key={l.id} className={`border-b border-[#1E2A4A] ${i % 2 === 0 ? '' : 'bg-[#141C35]/30'}`}>
                        <td className="px-4 py-2.5 text-xs text-[#4A5B7A]">{new Date(l.timestamp).toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-xs text-[#8899BB]">{l.username}</td>
                        <td className="px-4 py-2.5">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${l.action === 'CREATE' ? 'bg-emerald-500/10 text-emerald-400' : l.action === 'DELETE' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}`}>
                            {l.action}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[#8899BB] font-mono">{l.table_name}</td>
                        <td className="px-4 py-2.5 text-xs text-[#4A5B7A] font-mono">#{l.record_id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'stats' && stats && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Products', value: (stats as unknown as { total: number }).total, color: '#0096D6' },
                  { label: 'Active', value: (stats as unknown as { active: number }).active, color: '#10B981' },
                  { label: 'End of Sale', value: (stats as unknown as { endOfSale: number }).endOfSale, color: '#F59E0B' },
                  { label: 'End of Support', value: (stats as unknown as { endOfSupport: number }).endOfSupport, color: '#F97316' },
                  { label: 'Discontinued', value: (stats as unknown as { discontinued: number }).discontinued, color: '#64748B' },
                  { label: 'AI PC Products', value: (stats as unknown as { aiPc: number }).aiPc, color: '#00C8FF' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-[#0F1629] border border-[#1E2A4A] rounded-xl p-5">
                    <p className="text-3xl font-bold mb-1" style={{ color }}>{value}</p>
                    <p className="text-xs text-[#4A5B7A]">{label}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
