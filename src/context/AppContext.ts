import { createContext } from "react";
import type { ICartItem, IOrder, IProfile, IProject, ICommunityModel, IRisk, IFavoriteModel, IModelAsset, ISliceJob } from "@/data/types";
import type { IDevice, ITaskRow, ICurrent, ISlicePart, ITrialPart, ISurfaceRule } from "@/data/mock";

interface IAccount {
  id?: string;
  name: string;
  email: string;
}

/** 可收藏对象的最小结构，兼容社区模型与收藏条目。 */
export interface Favoriteable {
  id: string;
  name: string;
  author: string;
  version: string;
  image: string;
  method: string;
  license: string;
  tags: string[];
  likes: number;
}

export interface AppContextValue {
  account: IAccount | null;
  profiles: IProfile[];
  projects: IProject[];
  community: ICommunityModel[];
  favorites: IFavoriteModel[];
  risks: IRisk[];
  devices: IDevice[];
  tasks: ITaskRow[];
  sliceParts: ISlicePart[];
  trialPart: ITrialPart | null;
  surfaceRule: ISurfaceRule | null;
  current: ICurrent;
  cart: ICartItem[];
  order: IOrder;
  modelAssets: IModelAsset[];
  sliceJob: ISliceJob | null;
  activeProfileId: string;
  /** 后端清单是否已尝试加载完成（成功或失败均为 true，失败时回退内置 mock） */
  dataLoaded: boolean;
  dataError: string | null;
  login: (name: string, email: string) => Promise<IAccount>;
  logout: () => void;
  switchAccount: (a: IAccount) => void;
  setActiveProfile: (id: string) => void;
  addToCart: (item: ICartItem) => void;
  removeCartItem: (id: string) => void;
  clearCart: () => void;
  toggleFavorite: (model: Favoriteable) => void;
  addProfile: (payload: { name: string; source?: string; headCircumference?: string; email?: string }) => Promise<IProfile>;
  submitOrder: (payload: unknown) => Promise<IOrder>;
  createProject: (payload: unknown) => Promise<IProject>;
  publishModel: (payload: unknown) => Promise<ICommunityModel>;
}

export const AppContext = createContext<AppContextValue | null>(null);

export type { IAccount };
