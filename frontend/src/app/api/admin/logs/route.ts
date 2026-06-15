import { NextResponse } from 'next/server';
export async function GET() {
  return NextResponse.json({ logs: [], total: 0 });
}
