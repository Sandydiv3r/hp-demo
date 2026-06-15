import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/data';

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const result = getProducts({
    q: p.get('q') ?? undefined,
    category: p.get('category') ?? undefined,
    series: p.get('series') ?? undefined,
    lifecycle: p.get('lifecycle') ?? undefined,
    ai_pc: p.get('ai_pc') ?? undefined,
    limit: Number(p.get('limit') ?? 24),
    offset: Number(p.get('offset') ?? 0),
  });
  return NextResponse.json(result);
}
