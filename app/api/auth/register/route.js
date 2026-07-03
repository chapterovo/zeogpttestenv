import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createId } from '@paralleldrive/cuid2';
import db from '@/lib/db';
import { signSession } from '@/lib/auth';
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from '@/lib/session';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid body' }, { status: 400 });
  }

  const { email, password } = body ?? {};
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: 'missing credentials' }, { status: 400 });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return NextResponse.json(
      { ok: false, error: 'password too short (min 6)' },
      { status: 400 }
    );
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) {
    return NextResponse.json({ ok: false, error: 'email already registered' }, { status: 409 });
  }

  const id = createId();
  const now = Math.floor(Date.now() / 1000);
  const passwordHash = bcrypt.hashSync(password, 10);

  const tx = db.transaction(() => {
    db.prepare(
      'INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(id, email, passwordHash, 'USER', now);
    db.prepare(
      'INSERT INTO usage (user_id, total_available, expires_at) VALUES (?, ?, ?)'
    ).run(id, 200000000, now + 30 * 24 * 60 * 60);
  });
  tx();

  const { token } = await signSession(id);

  const res = NextResponse.json({
    ok: true,
    user: { id, email, role: 'USER' },
  });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
