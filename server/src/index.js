import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import "dotenv/config";
import { getPool, initDatabase } from "./db.js";
import { seedIfEmpty } from "./seed.js";
import {
  mapProfile, mapProject, mapCart, mapOrder, mapCommunity, mapDevice,
  mapTask, mapRisk, mapSlicePart, mapTrialPart, mapSurfaceRule, mapCurrentProject,
  mapUser, mapFavorite, parseJson, mapModelAsset, mapSliceJob,
} from "./mappers.js";

const app = express();
const PORT = Number(process.env.PORT || 4100);

// CORS：开发环境未配置 CORS_ORIGINS 时放开；上线后用逗号分隔填写前端公网域名白名单。
const corsOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors(corsOrigins.length ? { origin: corsOrigins, credentials: true } : {}));
app.use(express.json());

// pg 的 query 返回 { rows }；这里统一解出 rows 数组。
const query = async (sql, params) => {
  const { rows } = await getPool().query(sql, params);
  return rows;
};

// 收藏条目（join 社区模型）→ 前端对象；GET 与写接口共用同一形态。
const favoriteWithModel = (f) => ({
  id: f.id,
  userId: f.user_id ?? null,
  modelId: f.model_id ?? "",
  createdAt: f.created_at ?? "",
  name: f.name ?? "",
  author: f.author ?? "",
  version: f.version ?? "",
  image: f.image ?? "",
  method: f.method ?? "",
  license: f.license ?? "",
  tags: parseJson(f.tags),
  likes: Number(f.likes ?? 0),
});

// 按收藏 id 联表查出带模型信息的条目。
const findFavoriteWithModel = async (id) => {
  const rows = await query(
    `SELECT f.id, f.user_id, f.model_id, f.created_at,
        c.name, c.author, c.version, c.image, c.method, c.license, c.tags, c.likes
       FROM favorites f LEFT JOIN community_models c ON c.id = f.model_id
       WHERE f.id = $1 LIMIT 1`,
    [id],
  );
  return rows[0] ? favoriteWithModel(rows[0]) : null;
};

// ── 商户鉴权：HMAC 自签 token（无额外依赖）。原型阶段仍按邮箱 + role 判定，
// 不落密码哈希；token 仅作会话凭证。生产环境应替换为 JWT/会话并加密码哈希。
const ADMIN_SECRET = process.env.ADMIN_SECRET || crypto.randomBytes(32).toString("hex");

const signToken = (userId) => {
  const sig = crypto.createHmac("sha256", ADMIN_SECRET).update(userId).digest("hex");
  return `${userId}.${sig}`;
};

const verifyToken = (token) => {
  if (!token || typeof token !== "string") return null;
  const [userId, sig] = token.split(".");
  if (!userId || !sig || userId.includes(".")) return null;
  const expected = crypto.createHmac("sha256", ADMIN_SECRET).update(userId).digest("hex");
  // 先校验签名为合法 64 位十六进制，避免 Buffer.from 静默忽略非法字符。
  if (sig.length !== expected.length || !/^[0-9a-f]+$/.test(sig)) return null;
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expected, "hex");
  if (!crypto.timingSafeEqual(a, b)) return null;
  return userId;
};

// 受保护的 /api/admin/* 接口统一经此中间件校验：Bearer token 有效且账号为商户。
async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const userId = verifyToken(token);
    if (!userId) return res.status(401).json({ error: "未登录或登录已失效" });
    const rows = await query("SELECT * FROM users WHERE id = $1 AND role = 'merchant' LIMIT 1", [userId]);
    if (rows.length === 0) return res.status(403).json({ error: "无商户权限" });
    req.adminUser = mapUser(rows[0]);
    next();
  } catch (e) { next(e); }
}

// ── 只读清单 ──────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "curvia-server" }));

app.get("/api/profiles", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM profiles ORDER BY id")).map(mapProfile)); }
  catch (e) { next(e); }
});

app.get("/api/projects", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM projects ORDER BY updated_at DESC")).map(mapProject)); }
  catch (e) { next(e); }
});

app.get("/api/cart", async (req, res, next) => {
  try {
    const userId = req.query.userId;
    const sql = userId
      ? "SELECT * FROM cart_items WHERE user_id = $1 ORDER BY id"
      : "SELECT * FROM cart_items ORDER BY id";
    res.json((await query(sql, userId ? [userId] : [])).map(mapCart));
  } catch (e) { next(e); }
});

app.get("/api/orders", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM orders ORDER BY id DESC")).map(mapOrder)); }
  catch (e) { next(e); }
});

app.get("/api/community", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM community_models ORDER BY likes DESC")).map(mapCommunity)); }
  catch (e) { next(e); }
});

app.get("/api/favorites", async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT f.id, f.user_id, f.model_id, f.created_at,
        c.name, c.author, c.version, c.image, c.method, c.license, c.tags, c.likes
       FROM favorites f LEFT JOIN community_models c ON c.id = f.model_id
       ORDER BY f.created_at DESC`,
    );
    res.json(rows.map(favoriteWithModel));
  } catch (e) { next(e); }
});

app.get("/api/devices", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM devices ORDER BY id")).map(mapDevice)); }
  catch (e) { next(e); }
});

app.get("/api/tasks", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM tasks ORDER BY id")).map(mapTask)); }
  catch (e) { next(e); }
});

app.get("/api/risks", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM risks ORDER BY id")).map(mapRisk)); }
  catch (e) { next(e); }
});

app.get("/api/slice-parts", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM slice_parts ORDER BY id")).map(mapSlicePart)); }
  catch (e) { next(e); }
});

app.get("/api/trial-part", async (_req, res, next) => {
  try {
    const rows = await query("SELECT * FROM trial_part LIMIT 1");
    res.json(rows[0] ? mapTrialPart(rows[0]) : null);
  } catch (e) { next(e); }
});

app.get("/api/surface-rules", async (_req, res, next) => {
  try {
    const rows = await query("SELECT * FROM surface_rules LIMIT 1");
    res.json(rows[0] ? mapSurfaceRule(rows[0]) : null);
  } catch (e) { next(e); }
});

app.get("/api/current-project", async (_req, res, next) => {
  try {
    const rows = await query("SELECT * FROM current_project LIMIT 1");
    res.json(rows[0] ? mapCurrentProject(rows[0]) : null);
  } catch (e) { next(e); }
});

app.get("/api/model-assets", async (req, res, next) => {
  try {
    const kind = req.query.kind;
    if (kind) {
      const rows = await query("SELECT * FROM model_assets WHERE kind = $1 ORDER BY code", [kind]);
      res.json(rows.map(mapModelAsset));
    } else {
      const rows = await query("SELECT * FROM model_assets ORDER BY kind, code");
      res.json(rows.map(mapModelAsset));
    }
  } catch (e) { next(e); }
});

app.get("/api/slice-jobs/latest", async (_req, res, next) => {
  try {
    const rows = await query("SELECT * FROM slice_jobs ORDER BY created_at DESC LIMIT 1");
    res.json(rows[0] ? mapSliceJob(rows[0]) : null);
  } catch (e) { next(e); }
});

// ── 简化登录：按邮箱查/建，不落密码哈希 ─────────────────────────────────────
app.post("/api/users/login", async (req, res, next) => {
  try {
    const { name, email } = req.body || {};
    if (!email) return res.status(400).json({ error: "email 不能为空" });
    let rows = await query("SELECT * FROM users WHERE email = $1 LIMIT 1", [email]);
    if (rows.length === 0) {
      const id = `u-${Date.now()}`;
      await query("INSERT INTO users (id, name, email) VALUES ($1, $2, $3)", [id, name || email, email]);
      rows = await query("SELECT * FROM users WHERE email = $1 LIMIT 1", [email]);
    }
    const u = rows[0];
    res.json({ id: u.id, name: u.name, email: u.email });
  } catch (e) { next(e); }
});

// ── 购物车写操作 ────────────────────────────────────────────────────────────
app.post("/api/cart", async (req, res, next) => {
  try {
    const c = req.body || {};
    const id = c.id || `cart-${Date.now()}`;
    await query(
      `INSERT INTO cart_items
        (id, user_id, project_name, subject, head_circumference, material, slice_label, version, eta, price, count, precheck)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [id, c.userId ?? null, c.projectName, c.subject ?? "", c.headCircumference ?? "", c.material ?? "", c.slice ?? "", c.version ?? "", c.eta ?? "", c.price ?? 0, c.count ?? 1, !!c.precheck],
    );
    const rows = await query("SELECT * FROM cart_items WHERE id = $1 LIMIT 1", [id]);
    res.status(201).json(mapCart(rows[0]));
  } catch (e) { next(e); }
});

app.delete("/api/cart/:id", async (req, res, next) => {
  try {
    await query("DELETE FROM cart_items WHERE id = $1", [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.delete("/api/cart", async (req, res, next) => {
  try {
    const { userId } = req.body || {};
    if (userId) await query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
    else await query("DELETE FROM cart_items");
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── 收藏写操作：判重后插入；取消收藏按 modelId（可选 userId）删除 ──────────────
app.post("/api/favorites", async (req, res, next) => {
  try {
    const { userId, modelId } = req.body || {};
    if (!modelId) return res.status(400).json({ error: "modelId 不能为空" });
    // favorites.user_id 为 NOT NULL；原型未登录时归到内置演示用户，与种子口径一致。
    const uid = userId || "u-lin";

    const dup = await query("SELECT * FROM favorites WHERE user_id = $1 AND model_id = $2 LIMIT 1", [uid, modelId]);
    if (dup.length) return res.status(200).json(await findFavoriteWithModel(dup[0].id));

    const id = `fav-${Date.now()}`;
    await query("INSERT INTO favorites (id, user_id, model_id) VALUES ($1, $2, $3)", [id, uid, modelId]);
    res.status(201).json(await findFavoriteWithModel(id));
  } catch (e) { next(e); }
});

app.delete("/api/favorites/:modelId", async (req, res, next) => {
  try {
    const { userId } = req.body || {};
    let sql = "DELETE FROM favorites WHERE model_id = $1";
    const params = [req.params.modelId];
    if (userId) { sql += " AND user_id = $2"; params.push(userId); }
    const removed = await query(sql + " RETURNING id", params);
    res.json({ ok: true, removed: removed.length });
  } catch (e) { next(e); }
});

// ── 新建头型档案 ────────────────────────────────────────────────────────────
app.post("/api/profiles", async (req, res, next) => {
  try {
    const c = req.body || {};
    if (!c.name || !String(c.name).trim()) return res.status(400).json({ error: "name 不能为空" });
    const source = c.source === "standard" ? "standard" : "personal";
    const scan = c.scan === "saved" ? "saved" : "pending";
    const id = `p-${Date.now()}`;
    await query(
      `INSERT INTO profiles
        (id, user_id, name, email, head_circumference, photo, scan, photos_count, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [id, c.userId || null, c.name, c.email ?? "", c.headCircumference ?? "", c.photo ?? "", scan, c.photosCount ?? 0, source],
    );
    const rows = await query("SELECT * FROM profiles WHERE id = $1 LIMIT 1", [id]);
    res.status(201).json(mapProfile(rows[0]));
  } catch (e) { next(e); }
});

// ── 结算下单：可传 items（购物车项聚合）或直接字段；下单后清空购物车 ──────────
app.post("/api/orders", async (req, res, next) => {
  try {
    const c = req.body || {};
    const items = Array.isArray(c.items) ? c.items : [];
    const first = items[0] || {};
    const projectName = c.projectName || first.projectName || "未命名项目";
    const amount = c.amount ?? items.reduce((s, i) => s + Number(i.price || 0) * Number(i.count || 1), 0);
    const id = `ord-${Date.now()}`;
    const cloudTask = `CLD-${String(Date.now()).slice(-6)}`;
    await query(
      `INSERT INTO orders
        (id, user_id, cloud_task, project_name, subject, head_circumference, amount,
         material, slice_label, version, status, stage, image, eta)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        id, c.userId || null, cloudTask, projectName,
        c.subject ?? first.subject ?? "", c.headCircumference ?? first.headCircumference ?? "",
        amount, c.material ?? first.material ?? "", c.slice ?? first.slice ?? "", c.version ?? first.version ?? "",
        "submitted", 0, c.image ?? first.image ?? "", c.eta ?? first.eta ?? "",
      ],
    );
    await query("DELETE FROM cart_items WHERE ($1::text IS NULL OR user_id = $1)", [c.userId || null]);
    const rows = await query("SELECT * FROM orders WHERE id = $1 LIMIT 1", [id]);
    res.status(201).json(mapOrder(rows[0]));
  } catch (e) { next(e); }
});

// ── 新建项目 ────────────────────────────────────────────────────────────────
app.post("/api/projects", async (req, res, next) => {
  try {
    const c = req.body || {};
    if (!c.name || !String(c.name).trim()) return res.status(400).json({ error: "name 不能为空" });
    const id = `prj-${Date.now()}`;
    const updatedAt = new Date().toISOString();
    await query(
      `INSERT INTO projects
        (id, user_id, name, subject, status, source, updated_at, image, version)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [id, c.userId || null, c.name, c.subject ?? "", c.status ?? "draft", c.source ?? "", updatedAt, c.image ?? "", c.version ?? ""],
    );
    const rows = await query("SELECT * FROM projects WHERE id = $1 LIMIT 1", [id]);
    res.status(201).json(mapProject(rows[0]));
  } catch (e) { next(e); }
});

// ── 发布到社区模型 ──────────────────────────────────────────────────────────
app.post("/api/community", async (req, res, next) => {
  try {
    const c = req.body || {};
    if (!c.name || !String(c.name).trim()) return res.status(400).json({ error: "name 不能为空" });
    const id = `m-${Date.now()}`;
    const tags = JSON.stringify(Array.isArray(c.tags) ? c.tags : []);
    await query(
      `INSERT INTO community_models
        (id, user_id, name, author, version, image, method, license, tags, likes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id, c.userId || null, c.name, c.author ?? "匿名", c.version ?? "v1.0", c.image ?? "",
        c.method ?? "混合制造", c.license ?? "许可待确认", tags, 0,
      ],
    );
    const rows = await query("SELECT * FROM community_models WHERE id = $1 LIMIT 1", [id]);
    res.status(201).json(mapCommunity(rows[0]));
  } catch (e) { next(e); }
});

// ── 商户后台：单一内置商户（原型简化，不落密码哈希；登录后签发 HMAC token，其余接口经 requireAdmin 校验）──
app.post("/api/admin/login", async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: "email 不能为空" });
    const rows = await query("SELECT * FROM users WHERE email = $1 AND role = 'merchant' LIMIT 1", [email]);
    if (rows.length === 0) return res.status(401).json({ error: "商户账号不存在或未授权" });
    const u = rows[0];
    res.json({ ...mapUser(u), token: signToken(u.id) });
  } catch (e) { next(e); }
});

// 除登录外，所有 /api/admin/* 接口都必须经过商户鉴权。
app.use("/api/admin", requireAdmin);

app.get("/api/admin/overview", async (_req, res, next) => {
  try {
    const [users] = await query("SELECT COUNT(*) AS n FROM users WHERE role = 'user'");
    const [projects] = await query("SELECT COUNT(*) AS n FROM projects");
    const [orders] = await query("SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS total FROM orders");
    const [publishes] = await query("SELECT COUNT(*) AS n FROM community_models");
    const [favorites] = await query("SELECT COUNT(*) AS n FROM favorites");
    res.json({
      users: Number(users.n),
      projects: Number(projects.n),
      orders: Number(orders.n),
      orderTotal: Number(orders.total),
      publishes: Number(publishes.n),
      favorites: Number(favorites.n),
    });
  } catch (e) { next(e); }
});

app.get("/api/admin/users", async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT u.*,
        (SELECT COUNT(*) FROM profiles p WHERE p.user_id = u.id) AS profile_count,
        (SELECT COUNT(*) FROM projects pr WHERE pr.user_id = u.id) AS project_count,
        (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
        (SELECT COALESCE(SUM(o.amount),0) FROM orders o WHERE o.user_id = u.id) AS order_total,
        (SELECT COUNT(*) FROM community_models c WHERE c.user_id = u.id) AS publish_count,
        (SELECT COUNT(*) FROM favorites f WHERE f.user_id = u.id) AS favorite_count
       FROM users u WHERE u.role = 'user' ORDER BY u.created_at`,
    );
    res.json(rows.map((r) => ({
      ...mapUser(r),
      profileCount: Number(r.profile_count),
      projectCount: Number(r.project_count),
      orderCount: Number(r.order_count),
      orderTotal: Number(r.order_total ?? 0),
      publishCount: Number(r.publish_count),
      favoriteCount: Number(r.favorite_count),
    })));
  } catch (e) { next(e); }
});

app.get("/api/admin/users/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const rows = await query("SELECT * FROM users WHERE id = $1 AND role = 'user' LIMIT 1", [id]);
    if (rows.length === 0) return res.status(404).json({ error: "用户不存在" });
    const u = rows[0];
    const profiles = await query("SELECT * FROM profiles WHERE user_id = $1 ORDER BY id", [id]);
    const projects = await query("SELECT * FROM projects WHERE user_id = $1 ORDER BY updated_at DESC", [id]);
    const orders = await query("SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC", [id]);
    const cart = await query("SELECT * FROM cart_items WHERE user_id = $1 ORDER BY id", [id]);
    const publishes = await query("SELECT * FROM community_models WHERE user_id = $1 ORDER BY likes DESC", [id]);
    const favorites = await query(
      `SELECT f.*, c.name AS model_name, c.image AS model_image, c.likes
       FROM favorites f LEFT JOIN community_models c ON c.id = f.model_id
       WHERE f.user_id = $1 ORDER BY f.created_at DESC`, [id],
    );
    res.json({
      user: mapUser(u),
      profiles: profiles.map(mapProfile),
      projects: projects.map(mapProject),
      orders: orders.map(mapOrder),
      cart: cart.map(mapCart),
      publishes: publishes.map(mapCommunity),
      favorites: favorites.map((f) => ({ ...mapFavorite(f), modelName: f.model_name ?? "", modelImage: f.model_image ?? "", likes: f.likes ?? 0 })),
    });
  } catch (e) { next(e); }
});

app.get("/api/admin/orders", async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.id DESC`,
    );
    res.json(rows.map((r) => ({ ...mapOrder(r), userName: r.user_name ?? "—", userEmail: r.user_email ?? "" })));
  } catch (e) { next(e); }
});

app.get("/api/admin/community", async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT c.*, u.name AS author_user,
        (SELECT COUNT(*) FROM favorites f WHERE f.model_id = c.id) AS favorite_count
       FROM community_models c LEFT JOIN users u ON u.id = c.user_id ORDER BY c.likes DESC`,
    );
    res.json(rows.map((r) => ({ ...mapCommunity(r), authorUser: r.author_user ?? "—", favoriteCount: Number(r.favorite_count ?? 0) })));
  } catch (e) { next(e); }
});

app.get("/api/admin/favorites", async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT f.*, u.name AS user_name, c.name AS model_name, c.image AS model_image, c.likes
       FROM favorites f
       LEFT JOIN users u ON u.id = f.user_id
       LEFT JOIN community_models c ON c.id = f.model_id
       ORDER BY f.created_at DESC`,
    );
    res.json(rows.map((r) => ({ ...mapFavorite(r), userName: r.user_name ?? "—", modelName: r.model_name ?? "", modelImage: r.model_image ?? "", likes: Number(r.likes ?? 0) })));
  } catch (e) { next(e); }
});

// ── 错误兜底 ───────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("[server]", err);
  res.status(500).json({ error: err.message || "internal error" });
});

async function start() {
  await initDatabase();
  await seedIfEmpty();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[curvia-server] http://0.0.0.0:${PORT}/api`);
  });
}

start().catch((e) => {
  console.error("[server] 启动失败：", e.message);
  process.exit(1);
});
