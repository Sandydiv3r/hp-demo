import { NextRequest, NextResponse } from 'next/server';

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'hpnav2024';

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    return NextResponse.json({ token: 'demo-admin-token-2024', mustChangePassword: false });
  }
  return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
}
