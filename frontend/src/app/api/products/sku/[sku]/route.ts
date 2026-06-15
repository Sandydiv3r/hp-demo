import { NextRequest, NextResponse } from 'next/server';
import { getProductBySku } from '@/lib/data';

export async function GET(_: NextRequest, { params }: { params: { sku: string } }) {
  const product = getProductBySku(params.sku);
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(product);
}
