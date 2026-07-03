import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';

const FEATURES = [
  { icon: '⚡', title: '强大的模型', desc: '接入 GPT-4o、Claude 等主流大模型，一个入口全部搞定。' },
  { icon: '🔒', title: '安全可靠', desc: 'HttpOnly 会话、密码加密存储，账户数据全程加密传输。' },
  { icon: '📊', title: '额度透明', desc: '实时查看可用 token 与到期时间，用量一目了然。' },
  { icon: '🎁', title: '邀请有礼', desc: '邀请好友注册，双方均可获得额度奖励。' },
];

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <>
      <section className="hero">
        <h1>
          更聪明的 <span className="accent">AI</span> 助手
          <br />
          从 ZeoGPT 开始
        </h1>
        <p>一站式接入多种大模型，为你的对话、创作与开发提速。注册即送 2 亿 tokens。</p>
        <div className="hero-actions">
          <Link href="/dashboard" className="btn btn-lg">进入控制台</Link>
          <Link href="/pricing" className="btn btn-ghost btn-lg">查看套餐</Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">为什么选择 ZeoGPT</h2>
        <p className="section-sub">简单、快速、安全的 AI 使用体验</p>
        <div className="container" style={{ padding: 0 }}>
          <div className="grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="card">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0, textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
          <h2 className="section-title" style={{ fontSize: 22 }}>准备好开始了吗？</h2>
          <p className="section-sub" style={{ marginBottom: 20 }}>
            免费注册，立即领取 2 亿 tokens 体验额度。
          </p>
          <Link href="/dashboard" className="btn btn-lg" style={{ display: 'inline-block' }}>
            进入控制台
          </Link>
        </div>
      </section>

      <footer className="footer">© 2026 ZeoGPT · 演示站点</footer>
    </>
  );
}
