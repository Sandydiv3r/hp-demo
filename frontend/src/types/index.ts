export interface Product {
  id: number;
  name: string;
  sku: string;
  part_number: string | null;
  series: string | null;
  category: string | null;
  generation_tier: string | null;
  release_year: number | null;
  lifecycle_status: 'Active' | 'End of Sale' | 'End of Support' | 'Discontinued';
  is_ai_pc: number;
  successor_id: number | null;
  predecessor_id: number | null;
  description: string | null;
  is_published: number;
  specs?: Record<string, string>[];
  firmware?: FirmwareVersion[];
  successor?: { id: number; name: string; sku: string } | null;
  predecessor?: { id: number; name: string; sku: string } | null;
}

export interface FirmwareVersion {
  id: number;
  product_id: number;
  version: string;
  release_date: string | null;
  notes: string | null;
}

export interface Stats {
  total: number;
  active: number;
  endOfSale: number;
  endOfSupport: number;
  discontinued: number;
  aiPc: number;
  byCategory: { category: string; count: number }[];
  bySeries: { series: string; count: number }[];
  byYear: { release_year: number; count: number }[];
}
