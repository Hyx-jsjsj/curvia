import { createContext } from "react";
import type { ICartItem, IOrder, IProfile, IProject, ICommunityModel, IRisk, IFavoriteModel } from "@/data/types";
import type { IDevice, ITaskRow, ICurrent, ISlicePart, ITrialPart, ISurfaceRule } from "@/data/mock";

interface IAccount {
  name: string;
  email: string;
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
  activeProfileId: string;
  /** 后端清单是否已尝试加载完成（成功或失败均为 true，失败时回退内置 mock） */
  dataLoaded: boolean;
  dataError: string | null;
  login: (name: string, email: string) => void;
  logout: () => void;
  switchAccount: (a: IAccount) => void;
  setActiveProfile: (id: string) => void;
  addToCart: (item: ICartItem) => void;
  removeCartItem: (id: string) => void;
  clearCart: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export type { IAccount };
