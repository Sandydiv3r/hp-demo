// In dev, use Express backend; in production (Vercel), use Next.js API routes (empty string = relative)
const API = process.env.NEXT_PUBLIC_API_URL ?? '';

export async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

export const api = {
  products: {
    list: (params?: Record<string, string>) =>
      fetchAPI<{ products: import('@/types').Product[]; total: number }>(
        `/api/products?${new URLSearchParams(params)}`
      ),
    get: (id: number) => fetchAPI<import('@/types').Product>(`/api/products/${id}`),
    getBySku: (sku: string) => fetchAPI<import('@/types').Product>(`/api/products/sku/${sku}`),
    search: (params: Record<string, string>) =>
      fetchAPI<{ products: import('@/types').Product[]; total: number }>(
        `/api/products/search?${new URLSearchParams(params)}`
      ),
    autocomplete: (q: string) =>
      fetchAPI<import('@/types').Product[]>(`/api/products/autocomplete?q=${encodeURIComponent(q)}`),
  },
  stats: {
    get: () => fetchAPI<import('@/types').Stats>('/api/stats'),
  },
  fleet: {
    analyze: (identifiers: string[]) =>
      fetchAPI<{ results: FleetResult[]; summary: FleetSummary }>('/api/fleet/analyze', {
        method: 'POST',
        body: JSON.stringify({ identifiers }),
      }),
  },
  auth: {
    login: (username: string, password: string) =>
      fetchAPI<{ token: string; mustChangePassword: boolean }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
  },
  admin: {
    products: (params?: Record<string, string>, token?: string) =>
      fetchAPI<{ products: import('@/types').Product[]; total: number }>(
        `/api/admin/products?${new URLSearchParams(params)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      ),
    logs: (token: string) =>
      fetchAPI<{ logs: EditLog[]; total: number }>('/api/admin/logs', {
        headers: { Authorization: `Bearer ${token}` },
      }),
    createProduct: (data: Partial<import('@/types').Product>, token: string) =>
      fetchAPI<{ id: number }>('/api/products', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { Authorization: `Bearer ${token}` },
      }),
    updateProduct: (id: number, data: Partial<import('@/types').Product>, token: string) =>
      fetchAPI<{ success: boolean }>(`/api/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { Authorization: `Bearer ${token}` },
      }),
    deleteProduct: (id: number, token: string) =>
      fetchAPI<{ success: boolean }>(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }),
  },
};

export interface FleetResult {
  identifier: string;
  found: boolean;
  id?: number;
  name?: string;
  sku?: string;
  series?: string;
  category?: string;
  lifecycle_status?: string;
  release_year?: number;
  is_ai_pc?: number;
  successor?: { id: number; name: string; sku: string } | null;
}

export interface FleetSummary {
  total: number;
  found: number;
  notFound: number;
  active: number;
  endOfSale: number;
  endOfSupport: number;
  discontinued: number;
}

export interface EditLog {
  id: number;
  user_id: number;
  username: string;
  action: string;
  table_name: string;
  record_id: number;
  details: string;
  timestamp: string;
}
