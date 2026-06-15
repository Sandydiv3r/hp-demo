import { NextRequest, NextResponse } from 'next/server';
import { analyzeFleet } from '@/lib/data';

export async function POST(req: NextRequest) {
  const { identifiers } = await req.json();
  if (!Array.isArray(identifiers) || !identifiers.length) {
    return NextResponse.json({ error: 'identifiers array required' }, { status: 400 });
  }
  return NextResponse.json(analyzeFleet(identifiers));
}
