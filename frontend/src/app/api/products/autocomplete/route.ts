import { NextRequest, NextResponse } from 'next/server';
import { autocomplete } from '@/lib/data';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? '';
  return NextResponse.json(autocomplete(q));
}
