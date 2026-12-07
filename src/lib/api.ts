// 前端本地后端接口客户端。
// 默认指向本机 Express 服务；后端不可达时由调用方降级到内置 mock。

import type { IModelAsset, ISliceJob } from "@/data/types";

const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) || "http://localhost:4100/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `请求失败 ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // 只读清单
  profiles: () => request("/profiles"),
  projects: () => request("/projects"),
  cart: (userId?: string | null) =>
    request(userId ? `/cart?userId=${encodeURIComponent(userId)}` : "/cart"),
  orders: () => request("/orders"),
  community: () => request("/community"),
  devices: () => request("/devices"),
  tasks: () => request("/tasks"),
  risks: () => request("/risks"),
  sliceParts: () => request("/slice-parts"),
  trialPart: () => request("/trial-part"),
  surfaceRules: () => request("/surface-rules"),
  favorites: () => request("/favorites"),
  currentProject: () => request("/current-project"),
  modelAssets: (kind?: string) =>
    request<IModelAsset[]>(kind ? `/model-assets?kind=${encodeURIComponent(kind)}` : "/model-assets"),
  sliceJobLatest: () => request<ISliceJob | null>("/slice-jobs/latest"),

  // 写操作
  login: (name: string, email: string) =>
    request<{ id: string; name: string; email: string }>("/users/login", {
      method: "POST",
      body: JSON.stringify({ name, email }),
    }),
  addCart: (item: unknown) => request("/cart", { method: "POST", body: JSON.stringify(item) }),
  removeCart: (id: string) => request(`/cart/${id}`, { method: "DELETE" }),
  clearCart: (userId?: string | null) =>
    request("/cart", { method: "DELETE", body: JSON.stringify({ userId: userId ?? null }) }),

  // 收藏 / 档案 / 订单 / 项目 / 社区发布
  favoriteAdd: (modelId: string, userId?: string) =>
    request("/favorites", { method: "POST", body: JSON.stringify({ userId: userId ?? null, modelId }) }),
  favoriteRemove: (modelId: string, userId?: string) =>
    request(`/favorites/${modelId}`, { method: "DELETE", body: JSON.stringify({ userId: userId ?? null }) }),
  createProfile: (payload: unknown) => request("/profiles", { method: "POST", body: JSON.stringify(payload) }),
  createOrder: (payload: unknown) => request("/orders", { method: "POST", body: JSON.stringify(payload) }),
  createProject: (payload: unknown) => request("/projects", { method: "POST", body: JSON.stringify(payload) }),
  publishModel: (payload: unknown) => request("/community", { method: "POST", body: JSON.stringify(payload) }),
};

export { API_BASE };
