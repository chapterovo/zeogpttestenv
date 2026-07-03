import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const row = db
    .prepare('SELECT total_available, expires_at FROM usage WHERE user_id = ?')
    .get(user.id);

  // 响应体严格对齐 zeogpt: {totalAvailable, expiresAt}（unix 秒）
  return NextResponse.json({
    totalAvailable: row?.total_available ?? 0,
    expiresAt: row?.expires_at ?? 0,
  });
}
