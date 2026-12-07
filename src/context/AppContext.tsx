import { useState, useCallback, useEffect, type ReactNode } from "react";
import { AppContext, type IAccount } from "@/context/AppContext";
import { store } from "@/lib/store";
import { api } from "@/lib/api";
import {
  MOCK_CART, MOCK_ORDER, MOCK_PROFILES, MOCK_PROJECTS, MOCK_COMMUNITY, MOCK_RISKS,
  MOCK_DEVICES, MOCK_TASKS, CURRENT,
} from "@/data/mock";
import type {
  ICartItem, IOrder, IProfile, IProject, ICommunityModel, IRisk,
} from "@/data/types";
import type { IDevice, ITaskRow, ICurrent } from "@/data/mock";

export function AppProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<IAccount | null>(() =>
    store.get<IAccount | null>("account", null),
  );
  const [profiles, setProfiles] = useState<IProfile[]>(MOCK_PROFILES);
  const [projects, setProjects] = useState<IProject[]>(MOCK_PROJECTS);
  const [community, setCommunity] = useState<ICommunityModel[]>(MOCK_COMMUNITY);
  const [risks, setRisks] = useState<IRisk[]>(MOCK_RISKS);
  const [devices, setDevices] = useState<IDevice[]>(MOCK_DEVICES);
  const [tasks, setTasks] = useState<ITaskRow[]>(MOCK_TASKS);
  const [current, setCurrent] = useState<ICurrent>(CURRENT);
  const [cart, setCart] = useState<ICartItem[]>(() => store.get<ICartItem[]>("cart", MOCK_CART));
  const [order, setOrder] = useState<IOrder>(MOCK_ORDER);
  const [activeProfileId, setActiveProfileId] = useState<string>("p-xiaohe");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // 启动时从本地后端拉取清单；任一接口失败均回退内置 mock，保证原型不白屏。
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [p, pr, cm, r, dev, tk, cur, cartRes, orderRes] = await Promise.allSettled([
          api.profiles(), api.projects(), api.community(), api.risks(),
          api.devices(), api.tasks(), api.currentProject(), api.cart(), api.orders(),
        ]);
        if (cancelled) return;
        if (p.status === "fulfilled") setProfiles(p.value as IProfile[]);
        if (pr.status === "fulfilled") setProjects(pr.value as IProject[]);
        if (cm.status === "fulfilled") setCommunity(cm.value as ICommunityModel[]);
        if (r.status === "fulfilled") setRisks(r.value as IRisk[]);
        if (dev.status === "fulfilled") setDevices(dev.value as IDevice[]);
        if (tk.status === "fulfilled") setTasks(tk.value as ITaskRow[]);
        if (cur.status === "fulfilled" && cur.value) setCurrent(cur.value as ICurrent);
        if (cartRes.status === "fulfilled" && Array.isArray(cartRes.value)) setCart(cartRes.value as ICartItem[]);
        if (orderRes.status === "fulfilled" && Array.isArray(orderRes.value) && orderRes.value[0]) {
          setOrder(orderRes.value[0] as IOrder);
        }
        const failed = [p, pr, cm, r, dev, tk, cur, cartRes, orderRes].find((x) => x.status === "rejected");
        setDataError(failed && failed.status === "rejected" ? String(failed.reason) : null);
      } finally {
        if (!cancelled) setDataLoaded(true);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback((name: string, email: string) => {
    const a = { name, email };
    setAccount(a);
    store.set("account", a);
    // 简化登录：尽力落库，失败不阻断本地会话。
    api.login(name, email).catch(() => {});
  }, []);

  const logout = useCallback(() => {
    setAccount(null);
    store.remove("account");
  }, []);

  const switchAccount = useCallback((a: IAccount) => {
    setAccount(a);
    store.set("account", a);
  }, []);

  const setActiveProfile = useCallback((id: string) => setActiveProfileId(id), []);

  const addToCart = useCallback((item: ICartItem) => {
    setCart((prev) => {
      const next = [...prev, item];
      store.set("cart", next);
      return next;
    });
    api.addCart(item).catch(() => {});
  }, []);

  const removeCartItem = useCallback((id: string) => {
    setCart((prev) => {
      const next = prev.filter((i) => i.id !== id);
      store.set("cart", next);
      return next;
    });
    api.removeCart(id).catch(() => {});
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    store.set("cart", []);
    api.clearCart().catch(() => {});
  }, []);

  return (
    <AppContext.Provider
      value={{
        account,
        profiles,
        projects,
        community,
        risks,
        devices,
        tasks,
        current,
        cart,
        order,
        activeProfileId,
        dataLoaded,
        dataError,
        login,
        logout,
        switchAccount,
        setActiveProfile,
        addToCart,
        removeCartItem,
        clearCart,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
