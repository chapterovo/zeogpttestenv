import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const me = await getCurrentUser();
  if (!me) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  if (me.role !== 'ADMIN') {
    return NextResponse.json({ ok: false, error: 'forbidden' }, { status: 403 });
  }

  const users = db
    .prepare(
      `SELECT u.id, u.email, u.role, u.created_at,
              us.total_available, us.expires_at
         FROM users u
         LEFT JOIN usage us ON us.user_id = u.id
        ORDER BY u.created_at DESC`
    )
    .all();

  return NextResponse.json({
    ok: true,
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      createdAt: u.created_at,
      totalAvailable: u.total_available ?? 0,
      expiresAt: u.expires_at ?? 0,
    })),
  });
}
