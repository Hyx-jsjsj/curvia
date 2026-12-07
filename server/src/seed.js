import { getPool, countRows } from "./db.js";
import {
  USERS, ADMIN, PROFILES, PROJECTS, CART, ORDER, COMMUNITY, DEVICES, TASKS, RISKS,
  TRIAL_PART, SURFACE_RULE, CURRENT_PROJECT, FAVORITES, ASSET_BASE, ASSET_TRIAL, SLICE_JOB,
} from "./seed-data.js";
import { SLICE_PARTS } from "./slice-parts.js";

async function bulkInsert(table, columns, rows, mapRow) {
  if (!rows || rows.length === 0) return;
  const db = getPool();
  const values = rows.map(mapRow);
  let idx = 0;
  const rowPh = values.map(() => `(${columns.map(() => `$${++idx}`).join(", ")})`);
  const sql = `INSERT INTO "${table}" (${columns.join(", ")}) VALUES ${rowPh.join(", ")}`;
  await db.query(sql, values.flat());
}

export async function seedIfEmpty() {
  const db = getPool();

  if ((await countRows("users")) === 0) {
    const all = [...USERS, ADMIN];
    await bulkInsert("users", ["id", "name", "email", "role"], all, (u) => [u.id, u.name, u.email, u.role]);
  }

  if ((await countRows("profiles")) === 0) {
    await bulkInsert(
      "profiles",
      ["id", "user_id", "name", "email", "head_circumference", "photo", "scan", "photos_count", "source"],
      PROFILES,
      (p) => [p.id, p.user_id, p.name, p.email, p.headCircumference, p.photo, p.scan, p.photosCount, p.source],
    );
  }

  if ((await countRows("projects")) === 0) {
    await bulkInsert(
      "projects",
      ["id", "user_id", "name", "subject", "status", "source", "updated_at", "image", "version"],
      PROJECTS,
      (p) => [p.id, p.userId ?? null, p.name, p.subject, p.status, p.source, p.updatedAt, p.image, p.version],
    );
  }

  if ((await countRows("cart_items")) === 0) {
    await bulkInsert(
      "cart_items",
      ["id", "user_id", "project_name", "subject", "head_circumference", "material", "slice_label", "version", "eta", "price", "count", "precheck"],
      CART,
      (c) => [c.id, c.userId ?? null, c.projectName, c.subject, c.headCircumference, c.material, c.slice, c.version, c.eta, c.price, c.count, c.precheck],
    );
  }

  if ((await countRows("orders")) === 0) {
    await bulkInsert(
      "orders",
      ["id", "user_id", "cloud_task", "project_name", "subject", "head_circumference", "amount", "material", "slice_label", "version", "status", "stage", "image", "eta"],
      [ORDER],
      (o) => [o.id, o.userId ?? null, o.cloudTask, o.projectName, o.subject, o.headCircumference, o.amount, o.material, o.slice, o.version, o.status, o.stage, o.image, o.eta],
    );
  }

  if ((await countRows("community_models")) === 0) {
    await bulkInsert(
      "community_models",
      ["id", "user_id", "name", "author", "version", "image", "method", "license", "tags", "likes"],
      COMMUNITY,
      (m) => [m.id, m.userId ?? null, m.name, m.author, m.version, m.image, m.method, m.license, JSON.stringify(m.tags ?? []), m.likes],
    );
  }

  if ((await countRows("favorites")) === 0) {
    await bulkInsert(
      "favorites",
      ["id", "user_id", "model_id"],
      FAVORITES,
      (f) => [f.id, f.userId, f.modelId],
    );
  }

  if ((await countRows("devices")) === 0) {
    await bulkInsert(
      "devices",
      ["id", "name", "model", "mode", "axis", "nozzle", "workspace", "modes", "firmware"],
      DEVICES,
      (d) => [d.id, d.name, d.model, d.mode, d.axis, d.nozzle, d.workspace, JSON.stringify(d.modes ?? []), d.firmware],
    );
  }

  if ((await countRows("tasks")) === 0) {
    await bulkInsert(
      "tasks",
      ["id", "part", "category", "method", "base", "device", "material", "direction", "depends", "status"],
      TASKS,
      (t) => [t.id, t.part, t.category, t.method, t.base, t.device, t.material, t.direction, t.depends, t.status],
    );
  }

  if ((await countRows("risks")) === 0) {
    await bulkInsert(
      "risks",
      ["id", "part", "check_col", "reason", "verdict", "fix"],
      RISKS,
      (r) => [r.id, r.part, r.check, r.reason, r.verdict, r.fix],
    );
  }

  if ((await countRows("slice_parts")) === 0) {
    await bulkInsert(
      "slice_parts",
      ["id", "region", "segment", "volume", "size", "angle"],
      SLICE_PARTS,
      (s) => [s.id, s.region, s.segment, s.volume, s.size, s.angle],
    );
  }

  if ((await countRows("trial_part")) === 0) {
    await db.query(
      `INSERT INTO trial_part (id, vertices, triangles, volume, size, angle, radius_bound, sampled_radius, wall)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [TRIAL_PART.id, TRIAL_PART.vertices, TRIAL_PART.triangles, TRIAL_PART.volume, TRIAL_PART.size, TRIAL_PART.angle, TRIAL_PART.radiusBound, TRIAL_PART.sampledRadius, TRIAL_PART.wall],
    );
  }

  if ((await countRows("surface_rules")) === 0) {
    await db.query(
      `INSERT INTO surface_rules (id, min_radius, max_curvature, outer_min_radius, inner_min_radius, inner_max_curvature, clearance)
       VALUES (1, $1, $2, $3, $4, $5, $6)`,
      [SURFACE_RULE.minRadius, SURFACE_RULE.maxCurvature, SURFACE_RULE.outerMinRadius, SURFACE_RULE.innerMinRadius, SURFACE_RULE.innerMaxCurvature, SURFACE_RULE.clearance],
    );
  }

  if ((await countRows("current_project")) === 0) {
    await db.query(
      `INSERT INTO current_project
        (id, name, description, subject, head_circumference, version, source, ref_image, model_image, partition_image, trial_image, trial_side_image, slice_label, material, part_count, eta)
       VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        CURRENT_PROJECT.name, CURRENT_PROJECT.description, CURRENT_PROJECT.subject, CURRENT_PROJECT.headCircumference,
        CURRENT_PROJECT.version, CURRENT_PROJECT.source, CURRENT_PROJECT.refImage, CURRENT_PROJECT.modelImage,
        CURRENT_PROJECT.partitionImage, CURRENT_PROJECT.trialImage, CURRENT_PROJECT.trialSideImage,
        CURRENT_PROJECT.sliceLabel, CURRENT_PROJECT.material, CURRENT_PROJECT.partCount, CURRENT_PROJECT.eta,
      ],
    );
  }

  if ((await countRows("model_assets")) === 0) {
    const partAssets = SLICE_PARTS.map((p) => {
      const prefix = p.id.split("_")[0];
      // 分片面数与顶点数来自 parts.json：A 段 2888 顶点 / 5772 面，B、C 段 2960 顶点 / 5916 面。
      const isTop = prefix.endsWith("A");
      return {
        id: `asset-${prefix}`,
        code: prefix,
        kind: "part",
        name: `${p.region} · ${p.segment}`,
        meshUrl: `/three/${prefix}.stl`,
        vertices: isTop ? 2888 : 2960,
        triangles: isTop ? 5772 : 5916,
        volumeCm3: p.volume,
        sizeMm: p.size,
        angle: p.angle,
        source: "主体分片 · 离线轻量网格",
      };
    });
    const assets = [ASSET_BASE, ASSET_TRIAL, ...partAssets];
    await bulkInsert(
      "model_assets",
      ["id", "code", "kind", "name", "mesh_url", "vertices", "triangles", "volume_cm3", "size_mm", "angle", "source"],
      assets,
      (a) => [a.id, a.code, a.kind, a.name, a.meshUrl, a.vertices, a.triangles, a.volumeCm3, a.sizeMm, a.angle, a.source],
    );
  }

  // 存量分片资产补全面数/顶点数（早期种子写 0），幂等执行。
  for (const p of SLICE_PARTS) {
    const prefix = p.id.split("_")[0];
    const isTop = prefix.endsWith("A");
    await db.query(
      `UPDATE model_assets SET vertices = $2, triangles = $3
       WHERE kind = 'part' AND code = $1 AND (vertices = 0 OR triangles = 0)`,
      [prefix, isTop ? 2888 : 2960, isTop ? 5772 : 5916],
    );
  }

  if ((await countRows("slice_jobs")) === 0) {
    await db.query(
      `INSERT INTO slice_jobs
        (id, label, version, trace_url, edge_url, registration, stats, sampled, unsupported, usable, machine_ready, warnings)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        SLICE_JOB.id, SLICE_JOB.label, SLICE_JOB.version, SLICE_JOB.traceUrl, SLICE_JOB.edgeUrl,
        JSON.stringify(SLICE_JOB.registration), JSON.stringify(SLICE_JOB.stats),
        SLICE_JOB.sampled, SLICE_JOB.unsupported, SLICE_JOB.usable, SLICE_JOB.machineReady,
        JSON.stringify(SLICE_JOB.warnings),
      ],
    );
  }
}
