import { redirect } from 'next/navigation';
import db from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import UsageCards from '../components/UsageCards';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const usage = db
    .prepare('SELECT total_available, expires_at FROM usage WHERE user_id = ?')
    .get(user.id);

  const totalAvailable = usage?.total_available ?? 0;
  const expiresAt = usage?.expires_at ?? 0;

  return (
    <>
      <div className="container">
        <h1 className="page-title">仪表盘</h1>
        <div className="grid">
          <div className="card">
            <div className="stat-label">邮箱</div>
            <div className="stat-value" style={{ fontSize: 18 }}>{user.email}</div>
          </div>
          <div className="card">
            <div className="stat-label">角色</div>
            <div className="stat-value">
              <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                {user.role}
              </span>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <UsageCards initialTotalAvailable={totalAvailable} initialExpiresAt={expiresAt} />
        </div>
        <p className="hint" style={{ textAlign: 'left', marginTop: 24 }}>
          用户 ID：<span className="muted">{user.id}</span>
        </p>
      </div>
    </>
  );
}
