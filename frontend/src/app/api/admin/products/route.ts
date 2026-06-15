import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/data';

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  return NextResponse.json(getProducts({
    q: p.get('q') ?? undefined,
    limit: Number(p.get('limit') ?? 50),
    offset: Number(p.get('offset') ?? 0),
  }));
}
