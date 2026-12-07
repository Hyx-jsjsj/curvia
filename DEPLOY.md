# 上线部署说明（方案一：Render 后端 + Neon Postgres + 前端静态托管）

## 架构

```
C 端静态站点 ─┐
              ├─HTTPS─▶ Render 免费 Web Service（Express）─▶ Neon 免费 Postgres
商户后台静态站点 ─┘
```

- 后端：`server/`（Express + pg），监听平台注入的 `PORT`，接口前缀 `/api`。
- 数据库：Neon 免费 Postgres；表结构与种子由后端首次启动自动建表、灌库。
- 前端：C 端根目录、商户后台 `admin/`，各自构建为静态站点，构建期注入后端公网地址。

> 本运行时未绑定 Render / Neon / 静态托管平台的自动部署工具，**平台注册、建库、连仓库、填环境变量这几步需在官网控制台手动完成**；工程侧代码与配置已按下面要求就绪。

## 已完成的代码适配

- 数据层从 `mysql2` 切换到 `pg` 驱动；连接优先读 `DATABASE_URL`，未配置时用 `DB_*` 回退拼装。
- `sql/schema.sql` 已改写为 Postgres 方言（`JSONB` / `NUMERIC` / `TIMESTAMPTZ` / `CHECK` 约束，去掉 MySQL 反引号与 `ENUM`）。
- 全部查询占位符由 `?` 改为 `$n`，结果集按 pg 的 `{ rows }` 解包；JSON 列直传 JS 值、读取时兼容原生对象与字符串。
- 不再自动 `CREATE DATABASE`（Neon 库已预建，账号通常无建库权限）。
- 后端监听 `0.0.0.0`；CORS 支持 `CORS_ORIGINS` 白名单，留空仅开发放开。
- 已带 `render.yaml` 蓝图、`server/Dockerfile`（备用）、`server/.env.example`。

## 环境变量

### 后端（Render 环境变量，不打进前端包）

| 变量 | 说明 |
|---|---|
| `DATABASE_URL` | Neon 连接串，形如 `postgresql://user:pass@ep-xxxx.region.aws.neon.tech/dbname?sslmode=require` |
| `PG_SSL` | 云库默认 `require`；本地 Postgres 设 `disable` |
| `PORT` | Render 自动注入，无需手填；本地默认 4100 |
| `CORS_ORIGINS` | 两个前端公网域名，逗号分隔；上线后必须收敛，不再留空放开 |

### 前端构建期注入

| 变量 | 说明 |
|---|---|
| `VITE_API_BASE` | 公网后端接口地址，如 `https://curvia-server.onrender.com/api` |

C 端 `src/lib/api.ts`、后台 `admin/src/lib/api.ts` 均读取该变量；未配置时默认 `http://localhost:4100/api`。

## 部署步骤

### 1. 准备 Git 仓库

Render 与静态托管都通过 Git 仓库构建。先把本工程推到 GitHub / GitLab（私有仓库即可），确保 `server/node_modules`、两端 `dist`、`.env` 不被提交（已在 `.gitignore` 忽略）。

### 2. Neon 建库

1. 注册 Neon，新建一个 Postgres 项目，复制连接串（带 `?sslmode=require`）。
2. 库名沿用默认即可，无需手动建表——后端首次启动会执行 `schema.sql` 并灌种子。

### 3. Render 部署后端

方式一（蓝图）：仓库根目录已带 `render.yaml`，Render 选 `Blueprint` 导入仓库即可识别。

方式二（手动）：新建 Web Service → 连接仓库 →
- Root Directory：`server`
- Build Command：`npm install`
- Start Command：`npm start`
- 环境变量：填 `DATABASE_URL`、`PG_SSL=require`、`CORS_ORIGINS`（前端域名确定后再填）。

部署后访问 `https://<后端域名>/api/health`，返回 `{ "ok": true, ... }` 即后端通；再验 `/api/admin/overview` 等接口公网可达。

### 4. 部署两个前端静态站点

任选 Vercel / Netlify / Cloudflare Pages，分别新建项目、连接同一仓库：

**C 端**
- Root Directory：仓库根目录
- Build Command：`npm run build`
- Output Directory：`dist`
- 环境变量：`VITE_API_BASE=https://<后端域名>/api`

**商户后台 `admin/`**
- Root Directory：`admin`
- Build Command：`npm run build`
- Output Directory：`dist`
- 环境变量：`VITE_API_BASE=https://<后端域名>/api`

### 5. 回写跨域

拿到两个前端公网域名后，回到 Render 把 `CORS_ORIGINS` 填成这两个域名（逗号分隔），重启后端。

## 免费层局限（原型 / 答辩演示可接受，不适合正式商用）

- Render 免费 Web Service：约 15 分钟无活动休眠，下次访问冷启动慢几秒。
- Neon 免费：每项目 100 CU-hours、1GB 存储，空闲约 5 分钟挂起、唤醒为秒级。
- 免费额度不保证常驻在线；正式商用需升级付费或换常驻方案。

## 本地开发

本机需自行安装 Postgres（默认 5432），或直接把 `DATABASE_URL` 指向一个 Neon 开发库。`server/.env` 已按 Postgres 回退占位写好；`npm run reset-db` 会清空所有表，下次启动自动重建重灌种子（不再 `DROP DATABASE`）。

## 上线前检查清单

- [ ] `DATABASE_URL` 只存在后端环境变量，不打进前端包、不进仓库
- [ ] `CORS_ORIGINS` 已收敛为真实前端域名，不再留空放开
- [ ] 前端 `VITE_API_BASE` 指向公网 HTTPS 后端，不再是 localhost
- [ ] 登录替换原型简化鉴权（真实密码哈希 / 会话 / Token 校验）
- [ ] 商户后台增加服务端权限校验，不能只靠前端隐藏路由
- [ ] 隐私政策与用户告知齐备；只收集业务必要数据
- [ ] 两端分别构建部署，接口联调通过

## 边界提醒

- `.env` 与数据库凭据不要外传、不要提交仓库。
- 原型阶段的固定演示 token、免密登录不能用于生产。
- 行为埋点、客户数据导出/删除等能力当前未实现，上线前需单独评估合规与权限。
