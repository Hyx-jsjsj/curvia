// 本地原型库重置：清空所有表，后端下次启动会按 schema 重建并重灌种子。
// 仅用于开发演示，库内均为示例数据，不含真实用户信息。
import pg from "pg";
import "dotenv/config";

const connectionString =
  process.env.DATABASE_URL ||
  `postgres://${encodeURIComponent(process.env.DB_USER || "postgres")}:${encodeURIComponent(process.env.DB_PASSWORD || "")}@${process.env.DB_HOST || "127.0.0.1"}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || "curvia"}`;

const pool = new pg.Pool({ connectionString, ssl: process.env.PG_SSL !== "disable" ? { rejectUnauthorized: false } : false });

const tables = [
  "favorites", "community_models", "orders", "cart_items", "projects", "profiles",
  "current_project", "surface_rules", "trial_part", "slice_parts", "risks", "tasks",
  "devices", "users",
];

await pool.query(`TRUNCATE TABLE ${tables.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`);
console.log("[reset] all tables truncated");
await pool.end();
