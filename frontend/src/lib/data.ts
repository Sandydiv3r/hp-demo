import rawData from '@/data/db.json';
import type { Product } from '@/types';

export interface Spec { id: number; product_id: number; spec_key: string; spec_value: string; }
export interface Firmware { id: number; product_id: number; version: string; release_date: string; notes: string; }

const products = rawData.products as Product[];
const specs = rawData.specs as Spec[];
const firmware = rawData.firmware as Firmware[];

export function getProducts({ q, category, series, lifecycle, ai_pc, limit = 24, offset = 0 }: {
  q?: string; category?: string; series?: string; lifecycle?: string; ai_pc?: string; limit?: number; offset?: number;
}) {
  let filtered = products.filter(p => p.is_published);
  if (q) {
    const lq = q.toLowerCase();
    filtered = filtered.filter(p =>
      p.name?.toLowerCase().includes(lq) ||
      p.sku?.toLowerCase().includes(lq) ||
      p.part_number?.toLowerCase().includes(lq)
    );
  }
  if (category) filtered = filtered.filter(p => p.category === category);
  if (series) filtered = filtered.filter(p => p.series === series);
  if (lifecycle) filtered = filtered.filter(p => p.lifecycle_status === lifecycle);
  if (ai_pc === 'true') filtered = filtered.filter(p => p.is_ai_pc === 1);
  filtered.sort((a, b) => (b.release_year ?? 0) - (a.release_year ?? 0) || (a.name ?? '').localeCompare(b.name ?? ''));
  return { products: filtered.slice(offset, offset + limit), total: filtered.length };
}

export function getProductBySku(sku: string) {
  const p = products.find(p => p.sku === sku && p.is_published);
  if (!p) return null;
  return enrichProduct(p);
}

export function getProductById(id: number) {
  const p = products.find(p => p.id === id);
  if (!p) return null;
  return enrichProduct(p);
}

function enrichProduct(p: Product) {
  const productSpecs = specs.filter(s => s.product_id === p.id);
  const productFirmware = firmware.filter(f => f.product_id === p.id).sort((a, b) => b.release_date?.localeCompare(a.release_date ?? '') ?? 0);
  const successor = p.successor_id ? products.find(x => x.id === p.successor_id) : null;
  const predecessor = p.predecessor_id ? products.find(x => x.id === p.predecessor_id) : null;
  return {
    ...p,
    specs: productSpecs,
    firmware: productFirmware,
    successor: successor ? { id: successor.id, name: successor.name, sku: successor.sku } : null,
    predecessor: predecessor ? { id: predecessor.id, name: predecessor.name, sku: predecessor.sku } : null,
  };
}

export function autocomplete(q: string) {
  if (!q || q.length < 2) return [];
  const lq = q.toLowerCase();
  return products
    .filter(p => p.is_published && (p.name?.toLowerCase().includes(lq) || p.sku?.toLowerCase().includes(lq) || p.part_number?.toLowerCase().includes(lq)))
    .slice(0, 8)
    .map(p => ({ id: p.id, name: p.name, sku: p.sku, series: p.series, category: p.category, lifecycle_status: p.lifecycle_status }));
}

export function getStats() {
  const pub = products.filter(p => p.is_published);
  const byCategory: Record<string, number> = {};
  const bySeries: Record<string, number> = {};
  const byYear: Record<number, number> = {};
  pub.forEach(p => {
    if (p.category) byCategory[p.category] = (byCategory[p.category] ?? 0) + 1;
    if (p.series) bySeries[p.series] = (bySeries[p.series] ?? 0) + 1;
    if (p.release_year) byYear[p.release_year] = (byYear[p.release_year] ?? 0) + 1;
  });
  return {
    total: pub.length,
    active: pub.filter(p => p.lifecycle_status === 'Active').length,
    endOfSale: pub.filter(p => p.lifecycle_status === 'End of Sale').length,
    endOfSupport: pub.filter(p => p.lifecycle_status === 'End of Support').length,
    discontinued: pub.filter(p => p.lifecycle_status === 'Discontinued').length,
    aiPc: pub.filter(p => p.is_ai_pc === 1).length,
    byCategory: Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([category, count]) => ({ category, count })),
    bySeries: Object.entries(bySeries).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([series, count]) => ({ series, count })),
    byYear: Object.entries(byYear).sort((a, b) => Number(b[0]) - Number(a[0])).map(([y, count]) => ({ release_year: Number(y), count })),
  };
}

export function getGenerations() {
  const pub = products.filter(p => p.is_published);

  // Build chains: walk from roots (no predecessor) and follow successor links
  const visited = new Set<number>();

  function buildChain(p: Product): object {
    visited.add(p.id);
    const successor = p.successor_id ? pub.find(x => x.id === p.successor_id) : null;
    return {
      id: p.id, name: p.name, sku: p.sku, series: p.series, category: p.category,
      release_year: p.release_year, lifecycle_status: p.lifecycle_status, is_ai_pc: p.is_ai_pc,
      generation_tier: p.generation_tier,
      successor: successor && !visited.has(successor.id) ? buildChain(successor) : null,
    };
  }

  // Family groups with display names and colour
  const families = [
    { key: 'omnibook-ultra',   label: 'OmniBook Ultra',   color: '#0096D6', rootSkus: ['SPECTRE-14-2022'] },
    { key: 'omnibook-x',       label: 'OmniBook X',        color: '#00C8FF', rootSkus: ['OB-X-14-SXE-2024','OB-X-14-SXP-2024','OB-X-FLIP-14-2024'] },
    { key: 'omnibook-7',       label: 'OmniBook 7',        color: '#7B61FF', rootSkus: ['ENVY-14-2023','ENVY-16-2023'] },
    { key: 'omnibook-5',       label: 'OmniBook 5',        color: '#A78BFA', rootSkus: ['PAV-14-2023','PAV-15-2023','PAV-PLUS-14-2023','PAV-PLUS-16-2023'] },
    { key: 'omnibook-3',       label: 'OmniBook 3',        color: '#6EE7B7', rootSkus: ['OB3-14-2025','OB3-15-2025'] },
    { key: 'elitebook-ultra',  label: 'EliteBook Ultra',   color: '#F59E0B', rootSkus: ['DRAGONFLY-G3-2022'] },
    { key: 'elitebook-840',    label: 'EliteBook 840',     color: '#EF4444', rootSkus: ['EB-840-G9-2022'] },
    { key: 'elitebook-640',    label: 'EliteBook 640',     color: '#F97316', rootSkus: ['EB-640-G10-2023'] },
    { key: 'probook-440',      label: 'ProBook 440',       color: '#10B981', rootSkus: ['PB-440-G10-2023'] },
    { key: 'omen',             label: 'Omen Gaming',       color: '#DC2626', rootSkus: ['OMEN-16-2024-RTX4070','OMEN-17-2024','OMEN-TRX-14-2024'] },
    { key: 'zbook',            label: 'ZBook Workstation', color: '#8B5CF6', rootSkus: ['ZB-STUDIO-16-G11','ZB-FIREFLY-14-G11','ZB-FURY-16-G11'] },
  ];

  return families.map(fam => {
    visited.clear();
    const chains = fam.rootSkus
      .map(sku => pub.find(p => p.sku === sku))
      .filter(Boolean)
      .map(p => buildChain(p as Product));
    return { ...fam, chains };
  });
}

export function analyzeFleet(identifiers: string[]) {
  const results = identifiers.map(id => {
    const trimmed = id.trim();
    const p = products.find(p => p.sku === trimmed || p.part_number === trimmed);
    if (!p) return { identifier: trimmed, found: false };
    const successor = p.successor_id ? products.find(x => x.id === p.successor_id) : null;
    return {
      identifier: trimmed, found: true, id: p.id, name: p.name, sku: p.sku,
      series: p.series, category: p.category, lifecycle_status: p.lifecycle_status,
      release_year: p.release_year, is_ai_pc: p.is_ai_pc,
      successor: successor ? { id: successor.id, name: successor.name, sku: successor.sku } : null,
    };
  });
  const found = results.filter(r => r.found);
  return {
    results,
    summary: {
      total: identifiers.length,
      found: found.length,
      notFound: identifiers.length - found.length,
      active: found.filter(r => r.lifecycle_status === 'Active').length,
      endOfSale: found.filter(r => r.lifecycle_status === 'End of Sale').length,
      endOfSupport: found.filter(r => r.lifecycle_status === 'End of Support').length,
      discontinued: found.filter(r => r.lifecycle_status === 'Discontinued').length,
    },
  };
}
