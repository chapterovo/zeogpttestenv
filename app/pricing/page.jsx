import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

const PLANS = [
  {
    name: 'Free',
    price: '¥0',
    unit: '/ 月',
    desc: '适合个人体验与轻度使用',
    features: [
      { text: '每月 200 万 tokens', on: true },
      { text: 'GPT-4o mini 模型', on: true },
      { text: '标准响应速度', on: true },
      { text: '优先队列', on: false },
      { text: '团队协作', on: false },
    ],
  },
  {
    name: 'Plus',
    price: '¥68',
    unit: '/ 月',
    desc: '适合高频使用的个人开发者',
    featured: true,
    features: [
      { text: '每月 5000 万 tokens', on: true },
      { text: 'GPT-4o / Claude 全模型', on: true },
      { text: '更快的响应速度', on: true },
      { text: '优先队列', on: true },
      { text: '团队协作', on: false },
    ],
  },
  {
    name: 'Pro',
    price: '¥298',
    unit: '/ 月',
    desc: '适合团队与企业级使用',
    features: [
      { text: '每月 3 亿 tokens', on: true },
      { text: 'GPT-4o / Claude 全模型', on: true },
      { text: '最高优先级响应', on: true },
      { text: '优先队列', on: true },
      { text: '团队协作与管理后台', on: true },
    ],
  },
];

export default async function PricingPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <>
      <div className="container">
        <h1 className="page-title">套餐与定价</h1>
        <p className="page-sub">选择适合你的套餐，随时可升级或降级。</p>
        <div className="grid">
          {PLANS.map((plan) => (
            <div key={plan.name} className={`card plan-card${plan.featured ? ' featured' : ''}`}>
              {plan.featured && <span className="plan-tag">最受欢迎</span>}
              <div className="plan-name">{plan.name}</div>
              <div className="plan-price">
                {plan.price}
                <small>{plan.unit}</small>
              </div>
              <div className="plan-desc">{plan.desc}</div>
              <ul className="plan-features">
                {plan.features.map((f, i) => (
                  <li key={i} className={f.on ? '' : 'off'}>
                    {f.text}
                  </li>
                ))}
              </ul>
              <button className={plan.featured ? 'btn' : 'btn btn-ghost'} style={{ width: '100%' }}>
                {plan.name === 'Free' ? '当前套餐' : `升级到 ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
        <p className="hint" style={{ textAlign: 'left', marginTop: 24 }}>
          所有价格均为演示数据，暂未接入支付。
        </p>
      </div>
    </>
  );
}
