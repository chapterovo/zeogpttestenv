import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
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

  const user = db
    .prepare('SELECT id, email, password_hash, role FROM users WHERE email = ?')
    .get(email);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return NextResponse.json({ ok: false, error: 'invalid credentials' }, { status: 401 });
  }

  const { token } = await signSession(user.id);

  // 响应体严格对齐 zeogpt: {ok:true, user:{id,email,role}}，不返回 token
  const res = NextResponse.json({
    ok: true,
    user: { id: user.id, email: user.email, role: user.role },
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
