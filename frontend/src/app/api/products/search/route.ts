import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/data';

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  return NextResponse.json(getProducts({
    q: p.get('q') ?? undefined,
    category: p.get('category') ?? undefined,
    series: p.get('series') ?? undefined,
    lifecycle: p.get('lifecycle') ?? undefined,
    ai_pc: p.get('ai_pc') ?? undefined,
    limit: Number(p.get('limit') ?? 20),
    offset: Number(p.get('offset') ?? 0),
  }));
}
