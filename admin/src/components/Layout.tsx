import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, ShoppingBag, Images, AlertTriangle, LogOut, Scissors,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "数据概览", icon: LayoutDashboard, end: true },
  { to: "/users", label: "用户与档案", icon: Users, end: false },
  { to: "/orders", label: "订单与金额", icon: ShoppingBag, end: false },
  { to: "/community", label: "社区与收藏", icon: Images, end: false },
  { to: "/tasks", label: "工序与风险", icon: AlertTriangle, end: false },
];

export function Layout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 flex-col border-r border-border bg-sidebar">
        <div className="flex items-center gap-2 px-5 py-5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Scissors className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">曲造 CURVIA</p>
            <p className="text-xs text-muted-foreground">商户后台</p>
          </div>
        </div>
        <nav className="mt-2 flex flex-col gap-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm",
                  isActive ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-3 py-4">
          <div className="rounded-md border border-border p-3">
            <p className="text-sm font-medium">{session?.name ?? "商户"}</p>
            <p className="truncate text-xs text-muted-foreground">{session?.email ?? ""}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground"
          >
            <LogOut className="size-4" />
            退出登录
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
