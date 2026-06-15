'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Cpu, BarChart2, GitCompare, Package, Settings } from 'lucide-react';

const links = [
  { href: '/', label: 'Products', icon: Package },
  { href: '/compare', label: 'Compare', icon: GitCompare },
  { href: '/fleet', label: 'Fleet Analysis', icon: BarChart2 },
  { href: '/admin', label: 'Admin', icon: Settings },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  return (
    <nav className="sticky top-0 z-50 border-b border-[#1E2A4A] bg-[#0A0F1E]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0096D6] to-[#00C8FF] flex items-center justify-center group-hover:scale-110 transition-transform">
              <Cpu size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="gradient-text">HP</span>
              <span className="text-[#E8EDF5] ml-1">Navigator</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}>
                <motion.div
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    path === href
                      ? 'bg-[#0096D6]/10 text-[#0096D6] border border-[#0096D6]/30'
                      : 'text-[#8899BB] hover:text-[#E8EDF5] hover:bg-[#0F1629]'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon size={15} />
                  {label}
                </motion.div>
              </Link>
            ))}
          </div>

          {/* Mobile burger */}
          <button className="md:hidden text-[#8899BB] hover:text-white" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#1E2A4A] bg-[#0A0F1E]"
          >
            <div className="px-4 py-3 space-y-1">
              {links.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)}>
                  <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${path === href ? 'text-[#0096D6] bg-[#0096D6]/10' : 'text-[#8899BB]'}`}>
                    <Icon size={16} />
                    {label}
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
