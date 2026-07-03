import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { createId } from '@paralleldrive/cuid2';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const dataDir = path.join(process.cwd(), 'data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'app.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'USER',
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS usage (
    user_id TEXT PRIMARY KEY, total_available INTEGER NOT NULL DEFAULT 200000000,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    jti TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL
  );
`);

const now = Math.floor(Date.now() / 1000);
const monthLater = now + 30 * 24 * 60 * 60;

const seedUsers = [
  { email: 'admin@zeogpt.com', password: 'admin123456', role: 'ADMIN' },
  { email: 'user@zeogpt.com', password: 'user123456', role: 'USER' },
];

const insertUser = db.prepare(
  'INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
);
const insertUsage = db.prepare(
  'INSERT INTO usage (user_id, total_available, expires_at) VALUES (?, ?, ?)'
);

for (const u of seedUsers) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(u.email);
  if (existing) {
    console.log(`跳过（已存在）: ${u.email}`);
    continue;
  }
  const id = createId();
  insertUser.run(id, u.email, bcrypt.hashSync(u.password, 10), u.role, now);
  insertUsage.run(id, 200000000, monthLater);
  console.log(`创建 ${u.role}: ${u.email} / ${u.password}  (id=${id})`);
}

console.log('\n种子数据完成。');
db.close();
