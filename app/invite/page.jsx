import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import CopyButton from '../components/CopyButton';

// 基于用户 id 生成一个稳定、可读的邀请码（纯展示，不涉及接口）
function inviteCodeFromId(id) {
  return id.slice(-8).toUpperCase();
}

export default async function InvitePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const code = inviteCodeFromId(user.id);
  const inviteLink = `https://www.zeogpt.com/register?ref=${code}`;

  return (
    <>
      <div className="container">
        <h1 className="page-title">邀请好友</h1>
        <p className="page-sub">邀请好友注册 ZeoGPT，双方都可获得额度奖励。</p>

        <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
          <div className="card">
            <div className="stat-label">你的专属邀请码</div>
            <div className="invite-code-box">
              <div className="invite-code">{code}</div>
              <CopyButton text={code} label="复制邀请码" />
            </div>
          </div>

          <div className="card">
            <div className="stat-label">邀请链接</div>
            <div className="invite-code-box">
              <div className="invite-code" style={{ fontSize: 14, letterSpacing: 0 }}>
                {inviteLink}
              </div>
              <CopyButton text={inviteLink} label="复制链接" />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div className="stat-label" style={{ marginBottom: 10 }}>邀请奖励</div>
          <div className="reward-row">
            <span>好友成功注册</span>
            <span className="val">+1,000 万 tokens</span>
          </div>
          <div className="reward-row">
            <span>好友首次升级付费套餐</span>
            <span className="val">+5,000 万 tokens</span>
          </div>
          <div className="reward-row">
            <span>被邀请好友额外获得</span>
            <span className="val">+500 万 tokens</span>
          </div>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div className="stat-label" style={{ marginBottom: 10 }}>如何邀请</div>
          <ol className="steps">
            <li>复制上方的邀请码或邀请链接</li>
            <li>分享给你的好友（微信、邮件、社交媒体均可）</li>
            <li>好友通过链接注册，或在注册时填写你的邀请码</li>
            <li>好友注册成功后，奖励额度将自动发放到双方账户</li>
          </ol>
        </div>

        <p className="hint" style={{ textAlign: 'left', marginTop: 24 }}>
          奖励数据为演示内容，暂未接入真实发放逻辑。
        </p>
      </div>
    </>
  );
}
