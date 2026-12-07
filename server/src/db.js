import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DATABASE_URL, PG_SSL } = process.env;

// 优先使用平台注入的完整连接串（Neon / Render）；否则用 DB_* 拼装。
const connectionString =
  DATABASE_URL ||
  `postgres://${encodeURIComponent(DB_USER || "postgres")}:${encodeURIComponent(DB_PASSWORD || "")}@${DB_HOST || "127.0.0.1"}:${DB_PORT || 5432}/${DB_NAME || "curvia"}`;

// 云 Postgres（Neon）默认要求 SSL；本地 Postgres 设 PG_SSL=disable 关闭。
const useSsl = PG_SSL !== "disable";

let pool = null;

export function getPool() {
  if (!pool) {
    pool = new pg.Pool({
      connectionString,
      max: 10,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    });
  }
  return pool;
}

/** 旧库幂等补列：CREATE TABLE IF NOT EXISTS 不会改已有表，这里按需 ALTER ADD COLUMN。 */
async function migrate(db) {
  const need = [
    ["users", "role", "VARCHAR(32) NOT NULL DEFAULT 'user'"],
    ["projects", "user_id", "VARCHAR(64) NULL"],
    ["cart_items", "user_id", "VARCHAR(64) NULL"],
    ["orders", "user_id", "VARCHAR(64) NULL"],
    ["community_models", "user_id", "VARCHAR(64) NULL"],
  ];
  for (const [table, column, definition] of need) {
    const { rows } = await db.query(
      `SELECT column_name FROM information_schema.columns
       WHERE table_catalog = current_database() AND table_name = $1 AND column_name = $2`,
      [table, column],
    );
    if (rows.length === 0) {
      await db.query(`ALTER TABLE "${table}" ADD COLUMN "${column}" ${definition}`);
    }
  }
}

/** 云数据库实例通常已预建库：这里只建表、补列，不再执行 CREATE DATABASE。 */
export async function initDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, "..", "sql", "schema.sql"), "utf8");
  const db = getPool();
  await db.query(schema);
  await migrate(db);
}

/** 简单计数，判断表是否需要灌种子。 */
export async function countRows(table) {
  const { rows } = await getPool().query(`SELECT COUNT(*) AS n FROM "${table}"`);
  return Number(rows[0].n);
}
