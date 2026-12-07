import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  ShoppingBag,
  Printer,
  Settings,
  Bell,
  CloudUpload,
  Star,
} from "lucide-react";
import { useApp } from "@/context/useApp";
import { Toaster } from "@/components/ui/sonner";
import { BRAND, STAGES } from "@/data/mock";
import { cn } from "@/lib/utils";

const NAV = [
  { path: "/dashboard", label: "个人工作台", icon: LayoutDashboard, group: "工作空间" },
  { path: "/projects", label: "我的项目", icon: FolderKanban, group: "工作空间" },
  { path: "/profiles", label: "头型档案", icon: Users, group: "工作空间" },
  { path: "/devices", label: "我的设备", icon: Printer, group: "工作空间" },
  { path: "/orders", label: "制造与订单", icon: ShoppingBag, group: "工作空间" },
  { path: "/favorites", label: "收藏与使用记录", icon: Star, group: "社区" },
  { path: "/publish", label: "发布管理", icon: CloudUpload, group: "社区" },
  { path: "/settings", label: "通用设置", icon: Settings, group: "系统" },
];

const TOP_TABS = [
  { path: "/community", label: "社区" },
  { path: "/model", label: "造型" },
  { path: "/plan", label: "制造方案" },
  { path: "/slice", label: "切片预览" },
  { path: "/make", label: "制造与订单" },
  { path: "/dashboard", label: "项目" },
];

export const Layout = () => {
  const { account, cart } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  if (isAuthPage || !account) {
    return (
      <>
        <Outlet />
        <Toaster />
      </>
    );
  }

  const activeTop = TOP_TABS.find((t) => location.pathname.startsWith(t.path))?.path;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="flex w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        <div className="flex h-14 items-center gap-2 px-5">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">曲</span>
          <span className="text-base font-semibold tracking-tight">{BRAND}</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {["工作空间", "社区", "系统"].map((group) => (
            <div key={group} className="space-y-1">
              <p className="px-3 pb-1 pt-2 text-xs text-muted-foreground">{group}</p>
              {NAV.filter((n) => n.group === group).map((item) => {
                const active = location.pathname.startsWith(item.path);
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent",
                      active && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {item.label}
                    {item.path === "/orders" && cart.length > 0 && (
                      <span className="ml-auto rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                        {cart.length}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-6 border-b border-border bg-card px-6">
          <nav className="flex items-center gap-6">
            {TOP_TABS.map((t) => (
              <NavLink
                key={t.path}
                to={t.path}
                className={cn(
                  "relative text-sm text-muted-foreground hover:text-foreground",
                  activeTop === t.path && "font-medium text-foreground",
                )}
              >
                {t.label}
                {activeTop === t.path && (
                  <span className="absolute -bottom-[17px] left-0 right-0 h-0.5 bg-primary" />
                )}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <button type="button" className="text-sm text-muted-foreground hover:text-foreground" onClick={() => navigate("/devices")}>
              设备
            </button>
            <button type="button" className="text-sm text-muted-foreground hover:text-foreground" onClick={() => navigate("/help")}>
              帮助
            </button>
            <button type="button" className="relative text-muted-foreground hover:text-foreground" aria-label="通知" onClick={() => navigate("/orders")}>
              <Bell className="size-4" />
            </button>
            <button type="button" onClick={() => navigate("/settings")} className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {account.name.slice(0, 1)}
              </span>
              <span className="text-sm">{account.name}</span>
            </button>
          </div>
        </header>

        <StageBar />

        <main className="min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <Toaster />
    </div>
  );
}

function StageBar() {
  const location = useLocation();
  const stageByPath: Record<string, number> = {
    "/community": 0,
    "/model": 1,
    "/plan": 2,
    "/slice": 3,
    "/make": 4,
    "/assemble": 5,
  };
  const current = STAGES.findIndex((s) => location.pathname.startsWith(`/${s.key}`));
  const activeIdx = current >= 0 ? current : stageByPath[location.pathname] ?? -1;

  return (
    <div className="flex items-center gap-2 border-b border-border bg-card px-6 py-3">
      {STAGES.map((s, i) => (
        <div key={s.key} className="flex items-center gap-2">
          <span
            className={cn(
              "flex size-6 items-center justify-center rounded-full text-xs",
              i < activeIdx && "bg-success/10 text-success",
              i === activeIdx && "bg-primary text-primary-foreground",
              i > activeIdx && "bg-secondary text-muted-foreground",
            )}
          >
            {i < activeIdx ? "✓" : i + 1}
          </span>
          <span className={cn("text-sm", i === activeIdx ? "font-medium" : "text-muted-foreground")}>{s.label}</span>
          {i < STAGES.length - 1 && <span className="mx-2 h-px w-8 bg-border" />}
        </div>
      ))}
    </div>
  );
}
