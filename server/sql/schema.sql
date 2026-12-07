-- 曲造 CURVIA 原型库表结构（PostgreSQL / utf8）
-- 数据库由平台预建（Neon / Render Postgres），这里只负责建表。

CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(64)  PRIMARY KEY,
  name          VARCHAR(128) NOT NULL,
  email         VARCHAR(128) NOT NULL UNIQUE,
  role          VARCHAR(32)  NOT NULL DEFAULT 'user',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  id                  VARCHAR(64)  PRIMARY KEY,
  user_id             VARCHAR(64)  NULL,
  name                VARCHAR(128) NOT NULL,
  email               VARCHAR(128) NOT NULL DEFAULT '',
  head_circumference VARCHAR(32)  NOT NULL DEFAULT '',
  photo               VARCHAR(255) NOT NULL DEFAULT '',
  scan                VARCHAR(32)  NOT NULL DEFAULT 'pending'
    CHECK (scan IN ('saved', 'pending')),
  photos_count        INTEGER      NOT NULL DEFAULT 0,
  source              VARCHAR(32)  NOT NULL DEFAULT 'personal'
    CHECK (source IN ('personal', 'standard'))
);

CREATE TABLE IF NOT EXISTS projects (
  id          VARCHAR(64)  PRIMARY KEY,
  user_id     VARCHAR(64)  NULL,
  name        VARCHAR(255) NOT NULL,
  subject     VARCHAR(128) NOT NULL DEFAULT '',
  status      VARCHAR(32)  NOT NULL DEFAULT 'draft',
  source      VARCHAR(128) NOT NULL DEFAULT '',
  updated_at  VARCHAR(64)  NOT NULL DEFAULT '',
  image       VARCHAR(255) NOT NULL DEFAULT '',
  version     VARCHAR(64)  NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS cart_items (
  id                  VARCHAR(64)  PRIMARY KEY,
  user_id             VARCHAR(64)  NULL,
  project_name        VARCHAR(255) NOT NULL,
  subject             VARCHAR(128) NOT NULL DEFAULT '',
  head_circumference  VARCHAR(32)  NOT NULL DEFAULT '',
  material            VARCHAR(128) NOT NULL DEFAULT '',
  slice_label         VARCHAR(128) NOT NULL DEFAULT '',
  version             VARCHAR(64)  NOT NULL DEFAULT '',
  eta                 VARCHAR(32)  NOT NULL DEFAULT '',
  price               NUMERIC(10,2) NOT NULL DEFAULT 0,
  count               INTEGER      NOT NULL DEFAULT 1,
  precheck            BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS orders (
  id                  VARCHAR(64)  PRIMARY KEY,
  user_id             VARCHAR(64)  NULL,
  cloud_task          VARCHAR(64)  NOT NULL DEFAULT '',
  project_name        VARCHAR(255) NOT NULL,
  subject             VARCHAR(128) NOT NULL DEFAULT '',
  head_circumference  VARCHAR(32)  NOT NULL DEFAULT '',
  amount              NUMERIC(10,2) NOT NULL DEFAULT 0,
  material            VARCHAR(128) NOT NULL DEFAULT '',
  slice_label         VARCHAR(128) NOT NULL DEFAULT '',
  version             VARCHAR(64)  NOT NULL DEFAULT '',
  status              VARCHAR(32)  NOT NULL DEFAULT 'submitted',
  stage               INTEGER      NOT NULL DEFAULT 0,
  image               VARCHAR(255) NOT NULL DEFAULT '',
  eta                 VARCHAR(32)  NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS community_models (
  id        VARCHAR(64)  PRIMARY KEY,
  user_id   VARCHAR(64)  NULL,
  name      VARCHAR(255) NOT NULL,
  author    VARCHAR(128) NOT NULL DEFAULT '',
  version   VARCHAR(64)  NOT NULL DEFAULT '',
  image     VARCHAR(255) NOT NULL DEFAULT '',
  method    VARCHAR(64)  NOT NULL DEFAULT '',
  license   VARCHAR(64)  NOT NULL DEFAULT '',
  tags      JSONB        NULL,
  likes     INTEGER      NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS devices (
  id         VARCHAR(64)  PRIMARY KEY,
  name       VARCHAR(128) NOT NULL,
  model      VARCHAR(128) NOT NULL DEFAULT '',
  mode       VARCHAR(32)  NOT NULL DEFAULT '',
  axis       VARCHAR(255) NOT NULL DEFAULT '',
  nozzle     VARCHAR(64)  NOT NULL DEFAULT '',
  workspace  VARCHAR(128) NOT NULL DEFAULT '',
  modes      JSONB        NULL,
  firmware   VARCHAR(255) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS tasks (
  id         VARCHAR(64)  PRIMARY KEY,
  part       VARCHAR(255) NOT NULL,
  category   VARCHAR(64)  NOT NULL DEFAULT '',
  method     VARCHAR(128) NOT NULL DEFAULT '',
  base       VARCHAR(128) NOT NULL DEFAULT '',
  device     VARCHAR(128) NOT NULL DEFAULT '',
  material   VARCHAR(128) NOT NULL DEFAULT '',
  direction  VARCHAR(64)  NOT NULL DEFAULT '',
  depends    VARCHAR(64)  NOT NULL DEFAULT '',
  status     VARCHAR(32)  NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS risks (
  id          VARCHAR(64)  PRIMARY KEY,
  part        VARCHAR(255) NOT NULL,
  check_col   VARCHAR(255) NOT NULL DEFAULT '',
  reason      TEXT         NOT NULL,
  verdict     VARCHAR(32)  NOT NULL DEFAULT '',
  fix         VARCHAR(255) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS slice_parts (
  id       VARCHAR(64)  PRIMARY KEY,
  region   VARCHAR(64)  NOT NULL DEFAULT '',
  segment  VARCHAR(32)  NOT NULL DEFAULT '',
  volume   NUMERIC(10,3) NOT NULL DEFAULT 0,
  size     VARCHAR(64)  NOT NULL DEFAULT '',
  angle    NUMERIC(8,2)  NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS trial_part (
  id            VARCHAR(64)  PRIMARY KEY,
  vertices      INTEGER      NOT NULL DEFAULT 0,
  triangles     INTEGER      NOT NULL DEFAULT 0,
  volume        NUMERIC(10,3) NOT NULL DEFAULT 0,
  size          VARCHAR(64)  NOT NULL DEFAULT '',
  angle         NUMERIC(8,2)  NOT NULL DEFAULT 0,
  radius_bound  NUMERIC(8,2)  NOT NULL DEFAULT 0,
  sampled_radius NUMERIC(8,2)  NOT NULL DEFAULT 0,
  wall          VARCHAR(32)  NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS surface_rules (
  id                   INTEGER PRIMARY KEY DEFAULT 1,
  min_radius           VARCHAR(32)  NOT NULL DEFAULT '',
  max_curvature        VARCHAR(64)  NOT NULL DEFAULT '',
  outer_min_radius     VARCHAR(32)  NOT NULL DEFAULT '',
  inner_min_radius     VARCHAR(32)  NOT NULL DEFAULT '',
  inner_max_curvature  VARCHAR(64)  NOT NULL DEFAULT '',
  clearance            VARCHAR(32)  NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS current_project (
  id                INTEGER PRIMARY KEY DEFAULT 1,
  name              VARCHAR(255) NOT NULL,
  description       TEXT         NOT NULL,
  subject           VARCHAR(128) NOT NULL DEFAULT '',
  head_circumference VARCHAR(32) NOT NULL DEFAULT '',
  version           VARCHAR(64)  NOT NULL DEFAULT '',
  source            VARCHAR(128) NOT NULL DEFAULT '',
  ref_image         VARCHAR(255) NOT NULL DEFAULT '',
  model_image       VARCHAR(255) NOT NULL DEFAULT '',
  partition_image   VARCHAR(255) NOT NULL DEFAULT '',
  trial_image       VARCHAR(255) NOT NULL DEFAULT '',
  trial_side_image  VARCHAR(255) NOT NULL DEFAULT '',
  slice_label       VARCHAR(128) NOT NULL DEFAULT '',
  material          VARCHAR(128) NOT NULL DEFAULT '',
  part_count        INTEGER      NOT NULL DEFAULT 0,
  eta               VARCHAR(32)  NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS favorites (
  id          VARCHAR(64)  PRIMARY KEY,
  user_id     VARCHAR(64)  NOT NULL,
  model_id    VARCHAR(64)  NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 三维网格资产元数据：大文件（STL/bin）存前端静态目录，库里只存引用与几何统计。
CREATE TABLE IF NOT EXISTS model_assets (
  id           VARCHAR(64)  PRIMARY KEY,
  code         VARCHAR(64)  NOT NULL,
  kind         VARCHAR(32)  NOT NULL DEFAULT 'part'
    CHECK (kind IN ('base', 'trial', 'part')),
  name         VARCHAR(255) NOT NULL DEFAULT '',
  mesh_url     VARCHAR(255) NOT NULL DEFAULT '',
  vertices     INTEGER      NOT NULL DEFAULT 0,
  triangles    INTEGER      NOT NULL DEFAULT 0,
  volume_cm3   NUMERIC(10,3) NOT NULL DEFAULT 0,
  size_mm      VARCHAR(64)  NOT NULL DEFAULT '',
  angle        NUMERIC(8,2) NOT NULL DEFAULT 0,
  source       VARCHAR(128) NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 切片/轨迹结果元数据：轨迹 JSON 本体走前端静态目录，库里存统计、配准与状态。
CREATE TABLE IF NOT EXISTS slice_jobs (
  id            VARCHAR(64)  PRIMARY KEY,
  label         VARCHAR(255) NOT NULL DEFAULT '',
  version       VARCHAR(64)  NOT NULL DEFAULT '',
  trace_url     VARCHAR(255) NOT NULL DEFAULT '',
  edge_url      VARCHAR(255) NOT NULL DEFAULT '',
  registration  JSONB        NULL,
  stats         JSONB        NULL,
  sampled       INTEGER      NOT NULL DEFAULT 0,
  unsupported   INTEGER      NOT NULL DEFAULT 0,
  usable        INTEGER      NOT NULL DEFAULT 0,
  machine_ready BOOLEAN      NOT NULL DEFAULT FALSE,
  warnings      JSONB        NULL,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
