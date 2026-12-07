import { useState, useCallback, useEffect, type ReactNode } from "react";
import { AppContext, type IAccount, type Favoriteable } from "@/context/AppContext";
import { store } from "@/lib/store";
import { api } from "@/lib/api";
import {
  MOCK_CART, MOCK_ORDER, MOCK_PROFILES, MOCK_PROJECTS, MOCK_COMMUNITY, MOCK_RISKS,
  MOCK_DEVICES, MOCK_TASKS, MOCK_FAVORITES, CURRENT, SLICE_PARTS, TRIAL_PART, SURFACE_RULE,
} from "@/data/mock";
import type {
  ICartItem, IOrder, IProfile, IProject, ICommunityModel, IRisk, IFavoriteModel,
  IModelAsset, ISliceJob,
} from "@/data/types";
import type {
  IDevice, ITaskRow, ICurrent, ISlicePart, ITrialPart, ISurfaceRule,
} from "@/data/mock";

export function AppProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<IAccount | null>(() =>
    store.get<IAccount | null>("account", null),
  );
  const [profiles, setProfiles] = useState<IProfile[]>(MOCK_PROFILES);
  const [projects, setProjects] = useState<IProject[]>(MOCK_PROJECTS);
  const [community, setCommunity] = useState<ICommunityModel[]>(MOCK_COMMUNITY);
  const [favorites, setFavorites] = useState<IFavoriteModel[]>(MOCK_FAVORITES);
  const [risks, setRisks] = useState<IRisk[]>(MOCK_RISKS);
  const [devices, setDevices] = useState<IDevice[]>(MOCK_DEVICES);
  const [tasks, setTasks] = useState<ITaskRow[]>(MOCK_TASKS);
  const [sliceParts, setSliceParts] = useState<ISlicePart[]>(SLICE_PARTS);
  const [trialPart, setTrialPart] = useState<ITrialPart | null>(TRIAL_PART);
  const [surfaceRule, setSurfaceRule] = useState<ISurfaceRule | null>(SURFACE_RULE);
  const [current, setCurrent] = useState<ICurrent>(CURRENT);
  const [cart, setCart] = useState<ICartItem[]>(() => store.get<ICartItem[]>("cart", MOCK_CART));
  const [order, setOrder] = useState<IOrder>(MOCK_ORDER);
  const [modelAssets, setModelAssets] = useState<IModelAsset[]>([]);
  const [sliceJob, setSliceJob] = useState<ISliceJob | null>(null);
  const [activeProfileId, setActiveProfileId] = useState<string>("p-xiaohe");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // 启动时从本地后端拉取清单；任一接口失败均回退内置 mock，保证原型不白屏。
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [p, pr, cm, fv, r, dev, tk, sp, tp, sr, cur, cartRes, orderRes, assets, job] = await Promise.allSettled([
          api.profiles(), api.projects(), api.community(), api.favorites(), api.risks(),
          api.devices(), api.tasks(), api.sliceParts(), api.trialPart(), api.surfaceRules(),
          api.currentProject(), api.cart(account?.id), api.orders(),
          api.modelAssets(), api.sliceJobLatest(),
        ]);
        if (cancelled) return;
        if (p.status === "fulfilled") setProfiles(p.value as IProfile[]);
        if (pr.status === "fulfilled") setProjects(pr.value as IProject[]);
        if (cm.status === "fulfilled") setCommunity(cm.value as ICommunityModel[]);
        if (fv.status === "fulfilled" && Array.isArray(fv.value)) setFavorites(fv.value as IFavoriteModel[]);
        if (r.status === "fulfilled") setRisks(r.value as IRisk[]);
        if (dev.status === "fulfilled") setDevices(dev.value as IDevice[]);
        if (tk.status === "fulfilled") setTasks(tk.value as ITaskRow[]);
        if (sp.status === "fulfilled" && Array.isArray(sp.value)) setSliceParts(sp.value as ISlicePart[]);
        if (tp.status === "fulfilled" && tp.value) setTrialPart(tp.value as ITrialPart);
        if (sr.status === "fulfilled" && sr.value) setSurfaceRule(sr.value as ISurfaceRule);
        if (cur.status === "fulfilled" && cur.value) setCurrent(cur.value as ICurrent);
        if (cartRes.status === "fulfilled" && Array.isArray(cartRes.value)) setCart(cartRes.value as ICartItem[]);
        if (orderRes.status === "fulfilled" && Array.isArray(orderRes.value) && orderRes.value[0]) {
          setOrder(orderRes.value[0] as IOrder);
        }
        if (assets.status === "fulfilled" && Array.isArray(assets.value)) setModelAssets(assets.value as IModelAsset[]);
        if (job.status === "fulfilled" && job.value) setSliceJob(job.value as ISliceJob);
        const failed = [p, pr, cm, fv, r, dev, tk, sp, tp, sr, cur, cartRes, orderRes, assets, job].find((x) => x.status === "rejected");
        setDataError(failed && failed.status === "rejected" ? String(failed.reason) : null);
      } finally {
        if (!cancelled) setDataLoaded(true);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (name: string, email: string) => {
    // 先同步落地本地会话，避免跳转受保护页时 RequireAuth 读到空账号而弹回登录页。
    const fallback: IAccount = { name, email };
    setAccount(fallback);
    store.set("account", fallback);
    try {
      const u = await api.login(name, email);
      const a: IAccount = { id: u.id, name: u.name || name, email: u.email || email };
      setAccount(a);
      store.set("account", a);
      return a;
    } catch {
      return fallback;
    }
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
    const owned = { ...item, userId: account?.id ?? null };
    setCart((prev) => {
      const next = [...prev, owned];
      store.set("cart", next);
      return next;
    });
    api.addCart(owned).catch(() => {});
  }, [account?.id]);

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
    api.clearCart(account?.id).catch(() => {});
  }, [account?.id]);

  const toggleFavorite = useCallback((model: Favoriteable) => {
    const existed = favorites.some((f) => f.modelId === model.id);
    if (existed) {
      setFavorites((prev) => prev.filter((f) => f.modelId !== model.id));
      api.favoriteRemove(model.id, account?.id).catch(() => {});
    } else {
      const fav: IFavoriteModel = {
        id: `fav-local-${Date.now()}`,
        userId: account?.id ?? null,
        modelId: model.id,
        createdAt: new Date().toISOString(),
        name: model.name,
        author: model.author,
        version: model.version,
        image: model.image,
        method: model.method,
        license: model.license,
        tags: model.tags,
        likes: model.likes,
      };
      setFavorites((prev) => [fav, ...prev]);
      api.favoriteAdd(model.id, account?.id).catch(() => {});
    }
  }, [account?.id, favorites]);

  const addProfile = useCallback(async (payload: { name: string; source?: string; headCircumference?: string; email?: string }) => {
    const created = await api.createProfile({ ...payload, userId: account?.id ?? null }) as IProfile;
    setProfiles((prev) => [created, ...prev]);
    return created;
  }, [account?.id]);

  const submitOrder = useCallback(async (payload: unknown) => {
    const created = await api.createOrder({ ...(payload as Record<string, unknown>), userId: account?.id ?? null }) as IOrder;
    setOrder(created);
    setCart([]);
    store.set("cart", []);
    return created;
  }, [account?.id]);

  const createProject = useCallback(async (payload: unknown) => {
    const created = await api.createProject({ ...(payload as Record<string, unknown>), userId: account?.id ?? null }) as IProject;
    setProjects((prev) => [created, ...prev]);
    return created;
  }, [account?.id]);

  const publishModel = useCallback(async (payload: unknown) => {
    const created = await api.publishModel({ ...(payload as Record<string, unknown>), userId: account?.id ?? null }) as ICommunityModel;
    setCommunity((prev) => [created, ...prev]);
    return created;
  }, [account?.id]);

  return (
    <AppContext.Provider
      value={{
        account,
        profiles,
        projects,
        community,
        favorites,
        risks,
        devices,
        tasks,
        sliceParts,
        trialPart,
        surfaceRule,
        current,
        cart,
        order,
        modelAssets,
        sliceJob,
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
        toggleFavorite,
        addProfile,
        submitOrder,
        createProject,
        publishModel,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
