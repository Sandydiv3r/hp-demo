import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function lifecycleBadgeClass(status: string) {
  switch (status) {
    case 'Active': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'End of Sale': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'End of Support': return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
    case 'Discontinued': return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
  }
}

export function lifecycleDotColor(status: string) {
  switch (status) {
    case 'Active': return '#10B981';
    case 'End of Sale': return '#F59E0B';
    case 'End of Support': return '#F97316';
    case 'Discontinued': return '#64748B';
    default: return '#64748B';
  }
}

export function categoryIcon(category: string | null): string {
  switch (category) {
    case 'Laptop': return '💻';
    case '2-in-1': return '🔄';
    case 'Desktop': return '🖥️';
    case 'All-in-One': return '🖥️';
    case 'Gaming': return '🎮';
    case 'Gaming Desktop': return '🎮';
    case 'Mobile Workstation': return '⚡';
    case 'Desktop Workstation': return '🏗️';
    case 'Monitor': return '🖥️';
    case 'Printer': return '🖨️';
    case 'Dock': return '🔌';
    case 'Chromebook': return '🌐';
    case 'Thin Client': return '📦';
    default: return '📱';
  }
}
