# 曲造 CURVIA 后端（Express + PostgreSQL）

为前端原型提供 REST 数据接口。**浏览器不能直连数据库**，所有数据库访问都经过这个 Node 服务；可在本机开发运行，也可部署到 Render，数据库用 Neon 免费 Postgres（部署步骤见根目录 `DEPLOY.md`）。

## 目录

```
server/
├── package.json        # express / pg / cors / dotenv
├── .env.example        # 连接配置模板（复制为 .env 后填写）
├── sql/schema.sql      # 建表脚本（首次启动自动执行，Postgres 方言）
└── src/
    ├── index.js        # Express 入口 + 路由
    ├── db.js           # 连接池 / 建库 / 建表
    ├── seed.js         # 表为空时灌入种子数据
    ├── seed-data.js    # 种子（与前端 mock 对齐）
    ├── slice-parts.js  # 30 片分片种子
    └── mappers.js      # 数据库行 → 前端驼峰模型
```

## 启动

1. 安装依赖（已在本工程执行过一次）：

   ```bash
   cd server
   npm install
   ```

2. 复制配置并填写数据库连接：

   ```bash
   cp .env.example .env
   ```

   线上/Neon 直接填完整连接串；本机 Postgres 用回退配置：

   ```
   DATABASE_URL=
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=
   DB_NAME=curvia
   PG_SSL=disable
   PORT=4100
   ```

3. 启动后端（首次会自动建表、灌种子）：

   ```bash
   npm run start
   # 或开发热重载：npm run dev
   ```

   看到 `[curvia-server] http://localhost:4100/api` 即就绪。

4. 另起终端启动前端：

   ```bash
   npm run dev
   ```

   前端默认接口地址 `http://localhost:4100/api`；如需改端口，在前端 `.env.development.local` 设：

   ```
   VITE_API_BASE=http://localhost:4100/api
   ```

## 数据降级

后端未启动或接口报错时，前端自动回退到内置 `mock.ts` 种子数据，原型不会白屏；`dataError` 会记录最近一次接口失败原因。

## 前端对接状态

**已从数据库读取（含写库）**：头型档案、项目、社区模型、风险条目、当前项目、设备规格、制造工序、购物车（增/删/清空）、订单、简化登录账号。

**表与只读 API 已就绪，前端暂无明细展示位**：30 片分片明细（`/api/slice-parts`）、试片几何指标（`/api/trial-part`）、曲面规则门槛（`/api/surface-rules`）。页面目前只以文案（如“30 片”）呈现，未读取这些明细表。

**保留为前端演示态、未入库**：计算/预览进度状态、工序冲突列表、设备鉴权与校准步骤、切片打印参数、实验输入与批次、弹窗/选中/toast 等本地 UI 状态。

## 接口一览

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 健康检查 |
| GET | `/api/profiles` | 头型档案 |
| GET | `/api/projects` | 项目清单 |
| GET | `/api/cart` | 购物车 |
| GET | `/api/orders` | 订单 |
| GET | `/api/community` | 社区模型 |
| GET | `/api/devices` | 设备 |
| GET | `/api/tasks` | 逐件制造任务 |
| GET | `/api/risks` | 风险条目 |
| GET | `/api/slice-parts` | 30 片分片 |
| GET | `/api/trial-part` | 试片 |
| GET | `/api/surface-rules` | 曲面规则门槛 |
| GET | `/api/current-project` | 当前项目配置 |
| POST | `/api/users/login` | 简化登录：按邮箱查/建，不落密码 |
| POST | `/api/cart` | 加入购物车 |
| DELETE | `/api/cart/:id` | 删除购物车项 |
| DELETE | `/api/cart` | 清空购物车 |

### 商户后台接口（供 `admin/` 独立前端调用）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/admin/login` | 内置商户登录（按邮箱 + role=merchant 识别，返回演示 token） |
| GET | `/api/admin/overview` | 汇总指标：用户/项目/订单/金额/发布/收藏 |
| GET | `/api/admin/users` | 用户列表及档案、项目、订单、消费、发布、收藏计数 |
| GET | `/api/admin/users/:id` | 单用户详情：档案、项目、订单、购物车、发布、收藏 |
| GET | `/api/admin/orders` | 全部订单（带归属客户姓名/邮箱） |
| GET | `/api/admin/community` | 全部发布（带归属客户与收藏计数） |
| GET | `/api/admin/favorites` | 全部收藏记录（带客户与作品名） |

## 数据归属

`projects / cart_items / orders / community_models` 均带 `user_id` 归属于具体 C 端用户；`users.role` 区分 `user` 与 `merchant`；新增 `favorites` 表记录收藏。`db.js` 启动时幂等检查并补齐缺失列。

## 已落库的实体

用户（含商户角色）、头型档案、项目、购物车、订单、社区模型、收藏、设备、制造任务、风险、30 片分片、试片、曲面规则、当前项目配置。

页面内联的演示小表（设备识别鉴权、工序冲突列表等）仍为前端静态常量，未入库；如需继续迁移可按同样方式补表与接口。
