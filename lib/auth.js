import { SignJWT, jwtVerify } from 'jose';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import db from './db.js';
import { SESSION_COOKIE, SESSION_TTL_SECONDS, JWT_ISSUER } from './session.js';

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET 未配置');
  return new TextEncoder().encode(s);
}

// 签发 zg_session JWT，payload 结构严格对齐 zeogpt:
// { uid, iss:"zeogpt", jti, iat, exp }，有效期 7 天
export async function signSession(userId) {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + SESSION_TTL_SECONDS;
  const jti = randomUUID();

  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(JWT_ISSUER)
    .setJti(jti)
    .setIssuedAt(now)
    .setExpirationTime(exp)
    .sign(secret());

  db.prepare('INSERT INTO sessions (jti, user_id, expires_at) VALUES (?, ?, ?)').run(
    jti,
    userId,
    exp
  );

  return { token, jti, exp };
}

// 校验 token，返回 payload；无效返回 null
export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { issuer: JWT_ISSUER });
    // 会话须存在于 sessions 表（登出后会被删除）
    const row = db.prepare('SELECT jti FROM sessions WHERE jti = ?').get(payload.jti);
    if (!row) return null;
    return payload;
  } catch {
    return null;
  }
}

// 从请求 cookie 读取当前用户；未登录返回 null
export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const payload = await verifySession(token);
  if (!payload) return null;

  return db
    .prepare('SELECT id, email, role, created_at FROM users WHERE id = ?')
    .get(payload.uid);
}

export async function destroySession(token) {
  if (!token) return;
  try {
    const { payload } = await jwtVerify(token, secret(), { issuer: JWT_ISSUER });
    db.prepare('DELETE FROM sessions WHERE jti = ?').run(payload.jti);
  } catch {
    // token 无效则忽略
  }
}
