import type {
  AdminCommunity, AdminFavorite, AdminOrder, AdminOverview, AdminProject,
  AdminProfile, AdminRisk, AdminTask, AdminUser, AdminUserSummary, UserDetail,
  AdminModelAsset, AdminSliceJob,
} from "./types";

const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) || "http://localhost:4100/api";

const TOKEN_KEY = "curvia-admin-token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (!res.ok) {
    // 401：token 失效或未携带，清凭证并通知 AuthContext 退回登录页。
    if (res.status === 401) {
      clearToken();
      window.dispatchEvent(new Event("curvia-admin-logout"));
    }
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `请求失败 ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const adminApi = {
  login: (email: string) =>
    request<AdminUser & { token: string }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  overview: () => request<AdminOverview>("/admin/overview"),
  users: () => request<AdminUserSummary[]>("/admin/users"),
  userDetail: (id: string) => request<UserDetail>(`/admin/users/${id}`),
  orders: () => request<AdminOrder[]>("/admin/orders"),
  community: () => request<AdminCommunity[]>("/admin/community"),
  favorites: () => request<AdminFavorite[]>("/admin/favorites"),
  tasks: () => request<AdminTask[]>("/tasks"),
  risks: () => request<AdminRisk[]>("/risks"),
  modelAssets: () => request<AdminModelAsset[]>("/model-assets"),
  sliceJobLatest: () => request<AdminSliceJob | null>("/slice-jobs/latest"),
};
