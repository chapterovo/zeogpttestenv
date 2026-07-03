# ZeoGPT 用户管理系统

仿 [zeogpt.com](https://www.zeogpt.com) 的用户管理系统，接口格式与线上抓包**逐字段对齐**。基于 Next.js App Router + SQLite。

## 功能

- 用户注册 / 登录 / 登出（基于 HttpOnly Cookie 的 JWT 会话）
- 仪表盘：查看邮箱、角色、可用额度、额度到期时间，支持一键刷新额度
- 套餐页：三档套餐展示（演示，未接支付）
- 邀请好友页：专属邀请码 / 邀请链接 / 奖励规则（演示，未接后端）
- 管理后台：用户列表（仅 `ADMIN` 可访问）
- 统一导航：未登录显示「登录 / 注册」，已登录显示导航 +「退出登录」

## 技术栈

| 用途 | 选型 |
|------|------|
| 框架 | Next.js 15（App Router） |
| 数据库 | SQLite（`better-sqlite3`） |
| 密码哈希 | `bcryptjs` |
| JWT | `jose`（HS256） |
| 用户 ID | `@paralleldrive/cuid2`（cuid 格式） |

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 生成测试数据（创建管理员和普通用户）
npm run seed

# 3. 启动开发服务器
npm run dev
```

打开 http://localhost:3000 ，未登录会跳转到登录页。

### 测试账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | `admin@zeogpt.com` | `admin123456` |
| 普通用户 | `user@zeogpt.com` | `user123456` |

## 环境变量

在项目根目录的 `.env.local` 中配置：

```
JWT_SECRET=your-strong-random-secret
```

> ⚠️ 仓库内的 `JWT_SECRET` 是开发用占位值，**生产环境务必替换为强随机密钥**，否则任何人都能伪造 `zg_session` 会话。

## API 接口

所有接口的请求/响应格式与 zeogpt 线上抓包一致。认证通过 HttpOnly Cookie `zg_session`（HS256 JWT，有效期 7 天）。

### 认证

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/logout` | 登出 |

**登录** `POST /api/auth/login`

```json
// 请求
{ "email": "user@zeogpt.com", "password": "user123456" }

// 响应 200（并下发 Set-Cookie: zg_session=...）
{ "ok": true, "user": { "id": "...", "email": "...", "role": "USER" } }

// 失败 401
{ "ok": false, "error": "invalid credentials" }
```

**登出** `POST /api/auth/logout`

```json
{ "ok": true }
```

### 用户

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/user/me` | 获取当前用户信息 |
| GET | `/api/user/codex/usage` | 获取额度（需登录） |

**额度** `GET /api/user/codex/usage`

```json
{ "totalAvailable": 200000000, "expiresAt": 1785566078 }
```

- `totalAvailable`：可用 token 数
- `expiresAt`：额度到期时间（unix 秒）

### 管理员

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/admin/users` | 用户列表（仅 `ADMIN`，否则 403） |

## 会话（zg_session）说明

登录成功后服务端下发 HttpOnly Cookie `zg_session`，值为 HS256 JWT，payload 结构：

```json
{
  "uid": "<用户 id, cuid>",
  "iss": "zeogpt",
  "jti": "<会话 UUID>",
  "iat": 1783042895,
  "exp": 1783647695
}
```

有效期 7 天（`exp - iat = 604800`）。响应体不返回 token，token 仅存在于 Cookie 中。登出会从服务端删除对应 `jti` 会话记录并清除 Cookie。

## 目录结构

```
app/
├── api/                      # 后端接口（Route Handlers）
│   ├── auth/{login,logout,register}/route.js
│   ├── user/me/route.js
│   ├── user/codex/usage/route.js
│   └── admin/users/route.js
├── components/               # 共享组件
│   ├── Nav.jsx               # 统一导航（服务端组件，判断登录态）
│   ├── LogoutButton.jsx
│   ├── UsageCards.jsx        # 额度卡片 + 刷新按钮
│   └── CopyButton.jsx
├── login/page.jsx            # 登录页
├── register/page.jsx         # 注册页
├── dashboard/page.jsx        # 仪表盘
├── pricing/page.jsx          # 套餐页
├── invite/page.jsx           # 邀请好友页
├── admin/page.jsx            # 管理后台
├── page.jsx                  # 首页（需登录）
├── layout.jsx                # 根布局（含统一导航）
└── globals.css               # 全局样式

lib/
├── db.js                     # SQLite 连接与建表
├── auth.js                   # 会话签发/校验、获取当前用户
└── session.js                # 会话相关常量

scripts/
└── seed.js                   # 生成测试数据
```

## 数据库

首次运行 `npm run seed` 或启动服务时会在 `data/app.db` 自动创建 SQLite 数据库，包含三张表：

- `users`：用户（id、email、password_hash、role、created_at）
- `usage`：额度（user_id、total_available、expires_at）
- `sessions`：会话（jti、user_id、expires_at）

## 常见问题

**开发时出现 `ENOENT _document.js` 或页面 500？**
多为 `.next` 开发缓存损坏（常见于反复重启 dev server）。删除 `.next` 目录后重启即可：

```bash
rm -rf .next && npm run dev
```
