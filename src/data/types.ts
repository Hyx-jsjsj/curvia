// EXPORTS: IProfile, IProject, ICartItem, IOrder, ICommunityModel, ProjectStatus, OrderStatus, StageKey

export type ProjectStatus = "plan" | "draft" | "pending" | "printing" | "assembling";
export type OrderStatus = "submitted" | "printing" | "postprocess" | "done";

export interface IProfile {
  id: string;
  name: string;
  email: string;
  headCircumference: string;
  photo: string;
  scan: "saved" | "pending";
  photosCount: number;
  source: "personal" | "standard";
}

export interface IProject {
  id: string;
  name: string;
  subject: string;
  status: ProjectStatus;
  source: string;
  updatedAt: string;
  image: string;
  version: string;
}

export interface ICartItem {
  id: string;
  userId?: string | null;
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

export interface IOrder {
  id: string;
  cloudTask: string;
  projectName: string;
  subject: string;
  headCircumference: string;
  amount: number;
  material: string;
  slice: string;
  version: string;
  status: OrderStatus;
  stage: number;
  image: string;
  eta: string;
}

export interface ICommunityModel {
  id: string;
  name: string;
  author: string;
  version: string;
  image: string;
  method: "混合制造" | "曲面制造" | "平面零件" | "复杂发束";
  license: "许可可查" | "许可待确认" | "设备未知" | "作者声明";
  tags: string[];
  likes: number;
}

/** C 端收藏记录：关联一条社区模型，字段与 ICommunityModel 对齐并附收藏元信息。 */
export interface IFavoriteModel {
  id: string;
  userId: string | null;
  modelId: string;
  createdAt: string;
  name: string;
  author: string;
  version: string;
  image: string;
  method: string;
  license: string;
  tags: string[];
  likes: number;
}

export type StageKey = "model" | "fit" | "plan" | "slice" | "make" | "assemble";

export type RiskVerdict =
  | "未验证·阻断"
  | "需调整"
  | "当前规则通过"
  | "不适用"
  | "已过期"
  | "未计算";

export interface IRisk {
  id: string;
  part: string;
  check: string;
  reason: string;
  verdict: RiskVerdict;
  fix: string;
}

/** 三维网格资产：大文件走前端静态目录，库内只存引用与几何统计。 */
export interface IModelAsset {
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

/** 切片/轨迹结果：轨迹 JSON 本体在静态目录，库存统计、配准与状态落库。 */
export interface ISliceJob {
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
