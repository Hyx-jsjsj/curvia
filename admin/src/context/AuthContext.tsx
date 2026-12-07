import { createContext, useContext, useState, type ReactNode } from "react";
import { adminApi, clearToken, setToken } from "@/lib/api";
import type { AdminUser } from "@/lib/types";

interface Session extends AdminUser {
  token: string;
}

const SESSION_KEY = "curvia-admin-session";

function readSession(): Session | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as Session; } catch { return null; }
}

interface AuthContextValue {
  session: Session | null;
  login: (email: string) => Promise<Session>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);

  const login = async (email: string) => {
    const res = await adminApi.login(email);
    const next: Session = { id: res.id, name: res.name, email: res.email, role: res.role, createdAt: res.createdAt, token: res.token };
    setToken(next.token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    return next;
  };

  const logout = () => {
    clearToken();
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  };

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth 必须在 AuthProvider 内使用");
  return ctx;
}
