import express from "express";
import cors from "cors";
import "dotenv/config";
import { getPool, initDatabase } from "./db.js";
import { seedIfEmpty } from "./seed.js";
import {
  mapProfile, mapProject, mapCart, mapOrder, mapCommunity, mapDevice,
  mapTask, mapRisk, mapSlicePart, mapTrialPart, mapSurfaceRule, mapCurrentProject,
  mapUser, mapFavorite,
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

app.get("/api/cart", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM cart_items ORDER BY id")).map(mapCart)); }
  catch (e) { next(e); }
});

app.get("/api/orders", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM orders ORDER BY id DESC")).map(mapOrder)); }
  catch (e) { next(e); }
});

app.get("/api/community", async (_req, res, next) => {
  try { res.json((await query("SELECT * FROM community_models ORDER BY likes DESC")).map(mapCommunity)); }
  catch (e) { next(e); }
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
        (id, project_name, subject, head_circumference, material, slice_label, version, eta, price, count, precheck)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [id, c.projectName, c.subject ?? "", c.headCircumference ?? "", c.material ?? "", c.slice ?? "", c.version ?? "", c.eta ?? "", c.price ?? 0, c.count ?? 1, !!c.precheck],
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

app.delete("/api/cart", async (_req, res, next) => {
  try {
    await query("DELETE FROM cart_items");
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ── 商户后台：单一内置商户（原型简化，不落密码哈希、不做服务端会话）───────────
app.post("/api/admin/login", async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: "email 不能为空" });
    const rows = await query("SELECT * FROM users WHERE email = $1 AND role = 'merchant' LIMIT 1", [email]);
    if (rows.length === 0) return res.status(401).json({ error: "商户账号不存在或未授权" });
    const u = rows[0];
    res.json({ ...mapUser(u), token: "admin-demo-token" });
  } catch (e) { next(e); }
});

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
      `SELECT f.*, u.name AS user_name, c.name AS model_name, c.image AS model_image
       FROM favorites f
       LEFT JOIN users u ON u.id = f.user_id
       LEFT JOIN community_models c ON c.id = f.model_id
       ORDER BY f.created_at DESC`,
    );
    res.json(rows.map((r) => ({ ...mapFavorite(r), userName: r.user_name ?? "—", modelName: r.model_name ?? "", modelImage: r.model_image ?? "" })));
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
