// 数据库行（下划线列名）→ 前端驼峰模型；JSON 字段在这里解析。

export const parseJson = (v) => {
  if (v == null) return [];
  if (typeof v === "string") {
    try { return JSON.parse(v); } catch { return []; }
  }
  return v;
};

export const mapUser = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email ?? "",
  role: r.role ?? "user",
  createdAt: r.created_at ?? "",
});

export const mapProfile = (r) => ({
  id: r.id,
  userId: r.user_id ?? null,
  name: r.name,
  email: r.email ?? "",
  headCircumference: r.head_circumference ?? "",
  photo: r.photo ?? "",
  scan: r.scan,
  photosCount: r.photos_count ?? 0,
  source: r.source,
});

export const mapProject = (r) => ({
  id: r.id,
  userId: r.user_id ?? null,
  name: r.name,
  subject: r.subject ?? "",
  status: r.status,
  source: r.source ?? "",
  updatedAt: r.updated_at ?? "",
  image: r.image ?? "",
  version: r.version ?? "",
});

export const mapCart = (r) => ({
  id: r.id,
  userId: r.user_id ?? null,
  projectName: r.project_name,
  subject: r.subject ?? "",
  headCircumference: r.head_circumference ?? "",
  material: r.material ?? "",
  slice: r.slice_label ?? "",
  version: r.version ?? "",
  eta: r.eta ?? "",
  price: Number(r.price ?? 0),
  count: r.count ?? 1,
  precheck: !!r.precheck,
});

export const mapOrder = (r) => ({
  id: r.id,
  userId: r.user_id ?? null,
  cloudTask: r.cloud_task ?? "",
  projectName: r.project_name,
  subject: r.subject ?? "",
  headCircumference: r.head_circumference ?? "",
  amount: Number(r.amount ?? 0),
  material: r.material ?? "",
  slice: r.slice_label ?? "",
  version: r.version ?? "",
  status: r.status,
  stage: r.stage ?? 0,
  image: r.image ?? "",
  eta: r.eta ?? "",
});

export const mapCommunity = (r) => ({
  id: r.id,
  userId: r.user_id ?? null,
  name: r.name,
  author: r.author ?? "",
  version: r.version ?? "",
  image: r.image ?? "",
  method: r.method,
  license: r.license,
  tags: parseJson(r.tags),
  likes: r.likes ?? 0,
});

export const mapDevice = (r) => ({
  id: r.id,
  name: r.name,
  model: r.model ?? "",
  mode: r.mode,
  axis: r.axis ?? "",
  nozzle: r.nozzle ?? "",
  workspace: r.workspace ?? "",
  modes: parseJson(r.modes),
  firmware: r.firmware ?? "",
});

export const mapTask = (r) => ({
  id: r.id,
  part: r.part,
  category: r.category ?? "",
  method: r.method ?? "",
  base: r.base ?? "",
  device: r.device ?? "",
  material: r.material ?? "",
  direction: r.direction ?? "",
  depends: r.depends ?? "",
  status: r.status,
});

export const mapRisk = (r) => ({
  id: r.id,
  part: r.part,
  check: r.check_col ?? "",
  reason: r.reason ?? "",
  verdict: r.verdict,
  fix: r.fix ?? "",
});

export const mapSlicePart = (r) => ({
  id: r.id,
  region: r.region ?? "",
  segment: r.segment,
  volume: Number(r.volume ?? 0),
  size: r.size ?? "",
  angle: Number(r.angle ?? 0),
});

export const mapTrialPart = (r) => ({
  id: r.id,
  vertices: r.vertices ?? 0,
  triangles: r.triangles ?? 0,
  volume: Number(r.volume ?? 0),
  size: r.size ?? "",
  angle: Number(r.angle ?? 0),
  radiusBound: Number(r.radius_bound ?? 0),
  sampledRadius: Number(r.sampled_radius ?? 0),
  wall: r.wall ?? "",
});

export const mapSurfaceRule = (r) => ({
  minRadius: r.min_radius ?? "",
  maxCurvature: r.max_curvature ?? "",
  outerMinRadius: r.outer_min_radius ?? "",
  innerMinRadius: r.inner_min_radius ?? "",
  innerMaxCurvature: r.inner_max_curvature ?? "",
  clearance: r.clearance ?? "",
});

export const mapCurrentProject = (r) => ({
  name: r.name,
  desc: r.description ?? "",
  subject: r.subject ?? "",
  headCircumference: r.head_circumference ?? "",
  version: r.version ?? "",
  source: r.source ?? "",
  refImage: r.ref_image ?? "",
  modelImage: r.model_image ?? "",
  partitionImage: r.partition_image ?? "",
  trialImage: r.trial_image ?? "",
  trialSideImage: r.trial_side_image ?? "",
  slice: r.slice_label ?? "",
  material: r.material ?? "",
  partCount: r.part_count ?? 0,
  eta: r.eta ?? "",
});

export const mapFavorite = (r) => ({
  id: r.id,
  userId: r.user_id ?? null,
  modelId: r.model_id ?? "",
  createdAt: r.created_at ?? "",
});

export const mapModelAsset = (r) => ({
  id: r.id,
  code: r.code ?? "",
  kind: r.kind ?? "part",
  name: r.name ?? "",
  meshUrl: r.mesh_url ?? "",
  vertices: Number(r.vertices ?? 0),
  triangles: Number(r.triangles ?? 0),
  volumeCm3: Number(r.volume_cm3 ?? 0),
  sizeMm: r.size_mm ?? "",
  angle: Number(r.angle ?? 0),
  source: r.source ?? "",
});

export const mapSliceJob = (r) => ({
  id: r.id,
  label: r.label ?? "",
  version: r.version ?? "",
  traceUrl: r.trace_url ?? "",
  edgeUrl: r.edge_url ?? "",
  registration: parseJson(r.registration),
  stats: parseJson(r.stats),
  sampled: Number(r.sampled ?? 0),
  unsupported: Number(r.unsupported ?? 0),
  usable: Number(r.usable ?? 0),
  machineReady: !!r.machine_ready,
  warnings: parseJson(r.warnings),
});
