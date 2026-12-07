# 上线部署说明（Railway 后端 + Neon Postgres + Netlify 静态站点）

## 当前线上地址（原型演示）

| 端 | 地址 | 托管 |
|---|---|---|
| C 端静态站点 | https://lustrous-kataifi-8bec22.netlify.app | Netlify（免费，公开） |
| 商户后台静态站点 | https://scintillating-clafoutis-095a86.netlify.app | Netlify（免费，公开） |
| 后端 API | https://curvia-server-production.up.railway.app | Railway（试用额度） |
| 数据库 | Neon 免费 Postgres（连接串仅存后端环境变量与本地 `server/.env`，不入库、不外传） | Neon |

健康检查：`https://curvia-server-production.up.railway.app/api/health` → `{ "ok": true, "service": "curvia-server" }`。

## 架构

```
C 端静态站点 ─┐
              ├─HTTPS─▶ Railway Web Service（Express）─▶ Neon 免费 Postgres
商户后台静态站点 ─┘
```

- 后端：`server/`（Express + pg），监听平台注入的 `PORT`，接口前缀 `/api`。
- 数据库：Neon 免费 Postgres；表结构与种子由后端首次启动自动建表、灌库。
- 前端：C 端根目录、商户后台 `admin/`，各自构建为静态站点，构建期注入后端公网地址。

## 已完成的代码适配

- 数据层从 `mysql2` 切换到 `pg` 驱动；连接优先读 `DATABASE_URL`，未配置时用 `DB_*` 回退拼装。
- `sql/schema.sql` 为 Postgres 方言（`JSONB` / `NUMERIC` / `TIMESTAMPTZ` / `CHECK` 约束）。
- 查询占位符 `$n`，结果集按 pg 的 `{ rows }` 解包；JSONB 列写入前 `JSON.stringify`，读取时兼容原生对象与字符串。
- 不再自动 `CREATE DATABASE`（Neon 库已预建，账号通常无建库权限）。
- 后端监听 `0.0.0.0`；CORS 支持 `CORS_ORIGINS` 白名单，留空仅开发放开。
- `server/Dockerfile`（备用）、`server/.env.example` 已保留；`render.yaml` 为备用蓝图。

## 环境变量

### 后端（Railway 服务变量，不打进前端包）

| 变量 | 说明 |
|---|---|
| `DATABASE_URL` | Neon 连接串，形如 `postgresql://user:pass@ep-xxxx.region.aws.neon.tech/dbname?sslmode=require` |
| `PG_SSL` | 云库默认 `require`；本地 Postgres 设 `disable` |
| `PORT` | 平台自动注入，无需手填；本地默认 4100 |
| `CORS_ORIGINS` | 两个前端公网域名，逗号分隔；上线后必须收敛，不再留空放开 |
| `ADMIN_SECRET` | 商户后台 token 的 HMAC 签名密钥；不配置时进程内随机生成（重启后旧 token 失效）。生产环境应配置固定随机串 |

当前 `CORS_ORIGINS`：
`https://lustrous-kataifi-8bec22.netlify.app,https://scintillating-clafoutis-095a86.netlify.app`

### 前端构建期注入

| 变量 | 说明 |
|---|---|
| `VITE_API_BASE` | 公网后端接口地址，如 `https://curvia-server-production.up.railway.app/api` |

C 端 `src/lib/api.ts`、后台 `admin/src/lib/api.ts` 均读取该变量；未配置时默认 `http://localhost:4100/api`。

## 部署步骤（本次实际采用）

### 1. 准备 Git 仓库

工程已推到 GitHub 私有仓 `Hyx-jsjsj/curvia`（branch `main`）。确保 `server/node_modules`、两端 `dist`、`.env` 不被提交（已在 `.gitignore` 忽略）。

### 2. Neon 建库

注册 Neon，新建 Postgres 项目，复制连接串（带 `?sslmode=require`）。库名沿用默认即可，无需手动建表——后端首次启动执行 `schema.sql` 并灌种子。

### 3. Railway 部署后端

1. GitHub 登录 Railway，从 GitHub 仓库 `curvia` 新建服务。
2. Root Directory：`server`；Build Command：`npm install`；Start Command：`npm start`；健康检查路径 `/api/health`。
3. 服务变量：`DATABASE_URL`、`PG_SSL=require`、`CORS_ORIGINS`（前端域名确定后再填）。
4. 在 Settings → Networking 生成公网域名。

部署后访问 `/api/health` 返回 `{ "ok": true }` 即后端通；再验 `/api/community`、`/api/devices`、`/api/admin/overview` 等接口公网可达。

> 备注：Node 侧连接串去掉了 `channel_binding=require` 参数，仅保留 `sslmode=require`，以兼容 node-postgres 解析。

### 4. 本地构建两个前端静态产物

后端公网地址确定后，在本地注入 `VITE_API_BASE` 构建：

**C 端**（通用静态托管需禁用妙搭产物分层，保留标准 `dist/client`）：

```bash
# 工程根目录
DISABLE_MIAODA_OUTPUT=1 VITE_API_BASE=https://curvia-server-production.up.railway.app/api npm run build
```

**商户后台**：

```bash
cd admin
VITE_API_BASE=https://curvia-server-production.up.railway.app/api npm run build
```

两端产物根目录均带 `public/_redirects`（`/* /index.html 200`），保证 history 路由刷新不 404。

### 5. Netlify Drop 上传

1. GitHub 登录 Netlify（免信用卡，Free 团队）。
2. 进入 `app.netlify.com/drop`，分别把 C 端 `dist/client` 与 `admin/dist` 打成 zip 上传（或直接拖文件夹）。
3. 站点默认私有；在 Manage → Who can see it 里把 Production visibility 改为 **Public**。

### 6. 回写跨域

拿到两个前端公网域名后，在 Railway 服务变量里把 `CORS_ORIGINS` 填成这两个域名（逗号分隔），保存并重启后端。已验证：匹配域名回显 `Access-Control-Allow-Origin`，未知来源不回显。

## 免费层局限（原型 / 答辩演示可接受，不适合正式商用）

- Railway：试用额度 `$5 / 30 天`，额度用尽后服务暂停；长期常驻需升级付费。
- Netlify Free：静态托管免费，带宽与构建次数有免费额度限制。
- Neon 免费：每项目 100 CU-hours、1GB 存储，空闲约 5 分钟挂起、唤醒为秒级。
- 免费额度不保证常驻在线；正式商用需升级付费或换常驻方案。

## 当前数据接入情况

**已接入后端只读清单**（C 端 context 启动时拉取，失败回退内置 mock）：档案、项目、社区模型、收藏、风险、设备、工序、分片、试片、表面规则、当前项目、购物车、订单。

**已接入后端写接口**（前端 context 动作调用，乐观更新后落库）：

| 业务 | 接口 | 前端入口 |
|---|---|---|
| 收藏 / 取消收藏 | `POST /api/favorites`、`DELETE /api/favorites/:modelId`（应用层判重，未登录兜底内置演示用户） | 社区列表、社区详情、收藏页星星与「取消收藏」 |
| 新建头型档案 | `POST /api/profiles` | 新建档案表单 |
| 结算下单 | `POST /api/orders`（按购物车项聚合金额，下单后清空购物车） | 购物车「打开支付平台」 |
| 新建项目 | `POST /api/projects` | 参考图生成、导入模型确认 |
| 发布到社区 | `POST /api/community`（tags 走 JSONB） | 发布页「提交审核」 |

**尚未接入 / 仍是原型演示**：

- 收藏页「已使用」标签：无后端「使用记录」表，保留演示快照。
- 切片工作台 `/slice` 已落地：概览页聚合参数→计算→预览→预检→导出五步入口，并从 context 读取分片计数、试片与表面规则；最终预检 `/slice/precheck` 的风险表格接 `risks` 真实数据（阻断 / 需调整 / 通过计数与结论联动）。分片逐条明细网格、试片网格与规则阈值的逐字段渲染仍为演示界面，后续可直接从 `sliceParts` / `trialPart` / `surfaceRule` 取用。
- 制造与订单 `/make` 已落地概览：汇总当前订单、购物车、设备与逐件制造任务，入口直达结算、订单进度、设备/监控、装配与归档；订单、购物车、设备、任务数据取自 context。真实支付回调与设备实时回执仍为演示。
- 造型工作台 `/model` 已落地概览：汇总项目、档案、社区可选模型与当前造型版本，当前造型信息（对象、头围、材料、分片）取自 context；五步流程入口直达选择来源、上传/导入、AI 生成、预览编辑与头型适配，右栏关联我的项目、头型档案与社区带入。模型生成、三维编辑与适配过程仍为演示界面。
- 账号体系：仍是邮箱直登、无密码哈希；C 端写接口不带会话 token，`user_id` 为可选归属字段，未做多用户隔离。
- 文件上传（参考图 / 模型文件 / 授权凭证）、真实支付回调、发布审核流转、数据删除与编辑接口均未实现；发布的「版本说明 / 来源」等字段当前未单独建列落库。

## 本地开发

本机需自行安装 Postgres（默认 5432），或直接把 `DATABASE_URL` 指向一个 Neon 开发库。`server/.env` 已按 Postgres 回退占位写好；`npm run reset-db` 会清空所有表，下次启动自动重建重灌种子（不再 `DROP DATABASE`）。

## 上线前检查清单

- [x] `DATABASE_URL` 只存在后端环境变量，不打进前端包、不进仓库
- [x] `CORS_ORIGINS` 已收敛为真实前端域名，不再留空放开
- [x] 前端 `VITE_API_BASE` 指向公网 HTTPS 后端，不再是 localhost
- [ ] 登录替换原型简化鉴权（真实密码哈希 / 会话）；当前仍为邮箱直登、无密码
- [x] 商户后台增加服务端权限校验：`/api/admin/*` 经 `requireAdmin` 中间件校验 Bearer token 与 `role=merchant`，前端隐藏路由之外有后端拦截
- [ ] 隐私政策与用户告知齐备；只收集业务必要数据
- [x] 两端分别构建部署，接口联调通过

## 边界提醒

- `.env` 与数据库凭据不要外传、不要提交仓库。
- 原型阶段为邮箱直登、无密码哈希；商户 token 是进程内 HMAC 自签的会话凭证，二者都不能用于生产，正式上线需替换为密码哈希 + 服务端会话或标准 JWT。
- C 端部分页面在后端不可达时会降级到内置 mock；生产环境需统一数据源并去掉降级。
- 行为埋点、客户数据导出/删除等能力当前未实现，上线前需单独评估合规与权限。
