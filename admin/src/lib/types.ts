// 商户后台数据模型（与后端 /api/admin/* 返回的驼峰字段对齐）

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AdminUserSummary extends AdminUser {
  profileCount: number;
  projectCount: number;
  orderCount: number;
  orderTotal: number;
  publishCount: number;
  favoriteCount: number;
}

export interface AdminProfile {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  headCircumference: string;
  photo: string;
  scan: "saved" | "pending";
  photosCount: number;
  source: "personal" | "standard";
}

export interface AdminProject {
  id: string;
  userId: string | null;
  name: string;
  subject: string;
  status: string;
  source: string;
  updatedAt: string;
  image: string;
  version: string;
}

export interface AdminCartItem {
  id: string;
  userId: string | null;
  projectName: string;
  subject: string;
  headCircumference: string;
  material: string;
  slice: string;
  version: string;
  eta: string;
  price: number;
  count: number;
  precheck: boolean;
}

export interface AdminOrder {
  id: string;
  userId: string | null;
  cloudTask: string;
  projectName: string;
  subject: string;
  headCircumference: string;
  amount: number;
  material: string;
  slice: string;
  version: string;
  status: string;
  stage: number;
  image: string;
  eta: string;
  userName?: string;
  userEmail?: string;
}

export interface AdminCommunity {
  id: string;
  userId: string | null;
  name: string;
  author: string;
  version: string;
  image: string;
  method: string;
  license: string;
  tags: string[];
  likes: number;
  authorUser?: string;
  favoriteCount?: number;
}

export interface AdminFavorite {
  id: string;
  userId: string | null;
  modelId: string;
  createdAt: string;
  userName?: string;
  modelName?: string;
  modelImage?: string;
  likes?: number;
}

export interface AdminOverview {
  users: number;
  projects: number;
  orders: number;
  orderTotal: number;
  publishes: number;
  favorites: number;
}

export interface UserDetail {
  user: AdminUser;
  profiles: AdminProfile[];
  projects: AdminProject[];
  orders: AdminOrder[];
  cart: AdminCartItem[];
  publishes: AdminCommunity[];
  favorites: AdminFavorite[];
}

export interface AdminTask {
  id: string;
  part: string;
  category: string;
  method: string;
  base: string;
  device: string;
  material: string;
  direction: string;
  depends: string;
  status: string;
}

export interface AdminRisk {
  id: string;
  part: string;
  check: string;
  reason: string;
  verdict: string;
  fix: string;
}

export interface AdminModelAsset {
  id: string;
  code: string;
  kind: string;
  name: string;
  meshUrl: string;
  vertices: number;
  triangles: number;
  volumeCm3: number;
  sizeMm: string;
  angle: number;
  source: string;
}

export interface AdminSliceJob {
  id: string;
  label: string;
  version: string;
  traceUrl: string;
  edgeUrl: string;
  registration: Record<string, unknown>;
  stats: Record<string, number>;
  sampled: number;
  unsupported: number;
  usable: number;
  machineReady: boolean;
  warnings: string[];
}
