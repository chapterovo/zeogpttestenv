import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import LogoutButton from './LogoutButton';

// 统一导航：右上角未登录显示登录/注册，已登录显示退出登录
export default async function Nav() {
  const user = await getCurrentUser();

  return (
    <nav className="nav">
      <Link href="/" className="nav-brand">ZeoGPT</Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link href="/dashboard">仪表盘</Link>
            <Link href="/pricing">套餐</Link>
            <Link href="/invite">邀请好友</Link>
            {user.role === 'ADMIN' && <Link href="/admin">管理后台</Link>}
            <LogoutButton />
          </>
        ) : (
          <>
            <Link href="/login">登录</Link>
            <Link href="/register">注册</Link>
          </>
        )}
      </div>
    </nav>
  );
}
