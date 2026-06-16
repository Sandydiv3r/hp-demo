'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Cpu, BarChart2, GitCompare, Package, Settings, GitBranch } from 'lucide-react';

const links = [
  { href: '/',            label: 'Products',    icon: Package,   match: (p: string) => p === '/' || p.startsWith('/product') },
  { href: '/compare',     label: 'Compare',     icon: GitCompare,match: (p: string) => p === '/compare' },
  { href: '/generations', label: 'Lineage',     icon: GitBranch, match: (p: string) => p === '/generations' },
  { href: '/fleet',       label: 'Fleet',       icon: BarChart2, match: (p: string) => p === '/fleet' },
  { href: '/admin',       label: 'Admin',       icon: Settings,  match: (p: string) => p === '/admin' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  return (
    <nav
      className="sticky top-0 z-50 border-b border-[#1E2F50]/60"
      style={{ background: 'rgba(6, 11, 24, 0.92)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 3 }}
              transition={{ type: 'spring', stiffness: 400 }}
              className="relative w-8 h-8 rounded-xl flex items-center justify-center overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #0096D6, #00C8FF)' }}
            >
              <Cpu size={15} className="text-white relative z-10" />
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
            <div className="hidden xs:block">
              <span className="font-black text-base tracking-tight leading-none">
                <span className="gradient-text">HP</span>
                <span className="text-[#E8EDF5]"> Navigator</span>
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {links.map(({ href, label, icon: Icon, match }) => {
              const active = match(path);
              return (
                <Link key={href} href={href}>
                  <motion.div
                    className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      active ? 'text-[#0096D6]' : 'text-[#3A5070] hover:text-[#C8D5E8]'
                    }`}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    {active && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute inset-0 rounded-xl bg-[#0096D6]/8 border border-[#0096D6]/20"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <Icon size={13} />
                    <span>{label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#1E2F50] bg-[#0D1526]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-pulse" />
              <span className="text-[10px] text-[#2A3B5A] font-medium">LIVE</span>
            </div>

            {/* Mobile hamburger */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              aria-label="Toggle menu"
              className="md:hidden w-9 h-9 rounded-xl border border-[#1E2F50] flex items-center justify-center text-[#4A5B7A] bg-[#0D1526]"
              onClick={() => setOpen(o => !o)}
            >
              <AnimatePresence mode="wait" initial={false}>
                {open ? (
                  <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X size={16} />
                  </motion.span>
                ) : (
                  <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Menu size={16} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="md:hidden border-t border-[#1E2F50]/60 overflow-hidden"
            style={{ background: 'rgba(6, 11, 24, 0.98)', backdropFilter: 'blur(24px)' }}
          >
            <div className="px-4 py-4 space-y-1 pb-6">
              {links.map(({ href, label, icon: Icon, match }, i) => {
                const active = match(path);
                return (
                  <motion.div
                    key={href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link href={href} onClick={() => setOpen(false)}>
                      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? 'text-[#0096D6] bg-[#0096D6]/8 border border-[#0096D6]/25'
                          : 'text-[#4A5B7A] hover:text-[#C8D5E8] border border-transparent hover:border-[#1E2F50]'
                      }`}>
                        <Icon size={16} />
                        {label}
                        {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#0096D6]" />}
                      </div>
                    </Link>
                  </motion.div>
                );
              })}

              {/* Mobile status */}
              <div className="pt-3 flex items-center gap-2 px-4">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-pulse" />
                <span className="text-[10px] text-[#2A3B5A] font-medium">All systems live</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
