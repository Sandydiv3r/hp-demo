import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/lib/data';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const product = getProductById(Number(params.id));
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(product);
}
