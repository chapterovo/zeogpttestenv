import { redirect } from 'next/navigation';
import db from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

function formatDate(unixSec) {
  if (!unixSec) return '—';
  return new Date(unixSec * 1000).toLocaleString('zh-CN');
}

export default async function AdminPage() {
  const me = await getCurrentUser();
  if (!me) redirect('/login');
  if (me.role !== 'ADMIN') redirect('/dashboard');

  const users = db
    .prepare(
      `SELECT u.id, u.email, u.role, u.created_at, us.total_available
         FROM users u
         LEFT JOIN usage us ON us.user_id = u.id
        ORDER BY u.created_at DESC`
    )
    .all();

  return (
    <>
      <div className="container">
        <h1 className="page-title">管理后台 · 用户列表（{users.length}）</h1>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th>邮箱</th>
                <th>角色</th>
                <th>可用额度</th>
                <th>注册时间</th>
                <th>ID</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>{(u.total_available ?? 0).toLocaleString()}</td>
                  <td className="muted">{formatDate(u.created_at)}</td>
                  <td className="muted" style={{ fontSize: 12 }}>{u.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
