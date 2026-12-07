# 曲造 CURVIA · 商户后台（B 端）

独立于 C 端用户应用的商户侧前端，用于在商户/开发者视角查看客户及其业务数据。与 C 端共用同一个 `server/` 后端和本机 `curvia` 库。

## 架构

```
cos-wig-customizer/
├── src/            # C 端用户应用（React + Vite，端口 28417）
├── admin/          # B 端商户后台（本工程，React + Vite，端口 28418）
└── server/        # Express + PostgreSQL 后端（端口 4100），两端共用
```

- 两端是**独立前端工程**，各自有 `package.json` 与构建产物；后端与数据库共用。
- 后台只读展示业务数据，写操作仍在 C 端完成；后台不提供下单/改单能力。

## 启动

先后端，再后台：

```bash
# 1. 后端（首次自动建库、建表、灌种子）
cd server
npm install
npm start

# 2. 商户后台
cd ../admin
npm install
npm run dev
```

后台地址：`http://localhost:28418/`

## 内置商户账号

原型简化鉴权，不保存密码、不做服务端会话：

- 邮箱：`admin@curvia.local`
- 登录后本地存一个演示 token，后续请求带上；后端按 `users.role = 'merchant'` 识别。

## 页面与数据

| 页面 | 路由 | 数据来源 |
|---|---|---|
| 登录 | `/login` | `POST /api/admin/login` |
| 数据概览 | `/` | `/api/admin/overview`、`/api/admin/users`、`/api/admin/orders` |
| 用户与档案 | `/users` | `/api/admin/users` |
| 用户详情 | `/users/:id` | `/api/admin/users/:id`（档案/项目/订单/购物车/发布/收藏） |
| 订单与金额 | `/orders` | `/api/admin/orders` |
| 社区与收藏 | `/community` | `/api/admin/community`、`/api/admin/favorites` |
| 工序与风险 | `/tasks` | `/api/tasks`、`/api/risks` |

## 数据范围与边界（合规）

后台只展示**业务必要数据**：账号与联系方式、头型档案、项目、订单与金额、购物车遗留、社区发布、收藏、工序与风险。

明确不做：

- 不存、不展示密码明文（本原型登录也不落密码哈希）；
- 不采集通讯录、相册、定位、设备标识等与假发定制无关的隐私；
- 不提供对客户数据的导出、篡改或删除接口（原型阶段为只读）；
- 行为日志（浏览路径、停留时长等）目前未采集，如需要应先定义业务字段并告知用户。

正式上线前需补齐：隐私政策与用户告知、商户账号的真实鉴权与会话、操作审计、按商户隔离数据权限。

## 验证

```bash
cd admin
npm run typecheck   # TypeScript 类型检查
npm run build       # 生产构建到 admin/dist
```
