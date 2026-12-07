import type {
  IProfile,
  IProject,
  ICartItem,
  IOrder,
  ICommunityModel,
  IFavoriteModel,
  ProjectStatus,
} from "./types";

const BASE = (import.meta.env.MIAODA_CLIENT_BASE_PATH || "").replace(/\/$/, "");

export function asset(name: string): string {
  return `${BASE}/images/${name}`;
}

export const BRAND = "曲造 CURVIA";

// ── 本次用户上传定制：蓝色短发 · 遮眼刘海（参考图 + P2S 曲面试制 V0.7 切片包）──
export const CURRENT = {
  name: "蓝色短发 · 遮眼刘海",
  desc: "天空蓝短发，单侧遮眼长刘海，右侧粉绳发饰；按多视图参考还原包脸轮廓与发尾起伏。",
  subject: "小禾",
  headCircumference: "52 cm",
  version: "v03",
  source: "参考图 AI 生成",
  refImage: asset("ref-rem.jpg"),
  modelImage: asset("model-blue.png"),
  partitionImage: asset("partition-blue.png"),
  trialImage: asset("trial-front.png"),
  trialSideImage: asset("trial-side.png"),
  slice: "方案 P2S · 30 片",
  material: "哑光 TPU 90A",
  partCount: 30,
  eta: "96 小时",
};

export type ICurrent = typeof CURRENT;

export interface ISlicePart {
  id: string;
  region: string;
  segment: "顶段" | "中段" | "发尾段";
  volume: number;
  size: string;
  angle: number;
}

// 30 片主体：H01–H10 沿头围依次编号，A/B/C 分别为顶段、中段、发尾段（来自切片包曲率与分片数据.json）
export const SLICE_PARTS: ISlicePart[] = [
  { id: "H01A_左后侧", region: "左后侧", segment: "顶段", volume: 3.96, size: "70.7×37.9×45 mm", angle: 78.1 },
  { id: "H01B_左后侧", region: "左后侧", segment: "中段", volume: 11.3, size: "57.4×104.6×77.8 mm", angle: 71.6 },
  { id: "H01C_左后侧", region: "左后侧", segment: "发尾段", volume: 10.74, size: "41.8×83.4×80.3 mm", angle: 70.6 },
  { id: "H02A_左后脑", region: "左后脑", segment: "顶段", volume: 5.18, size: "68.8×44.5×65.5 mm", angle: 74.4 },
  { id: "H02B_左后脑", region: "左后脑", segment: "中段", volume: 8.96, size: "47.9×69.6×76.8 mm", angle: 71.4 },
  { id: "H02C_左后脑", region: "左后脑", segment: "发尾段", volume: 11.69, size: "47.7×86.6×80.8 mm", angle: 69.9 },
  { id: "H03A_后脑左", region: "后脑左", segment: "顶段", volume: 3.12, size: "47.4×40.8×67.8 mm", angle: 75.0 },
  { id: "H03B_后脑左", region: "后脑左", segment: "中段", volume: 10.95, size: "61.8×102.9×51.9 mm", angle: 67.3 },
  { id: "H03C_后脑左", region: "后脑左", segment: "发尾段", volume: 8.44, size: "62.1×83.6×51.7 mm", angle: 67.8 },
  { id: "H04A_后脑右", region: "后脑右", segment: "顶段", volume: 4.04, size: "45.7×38.5×77.2 mm", angle: 75.3 },
  { id: "H04B_后脑右", region: "后脑右", segment: "中段", volume: 9.09, size: "61.9×89.1×50 mm", angle: 67.3 },
  { id: "H04C_后脑右", region: "后脑右", segment: "发尾段", volume: 9.37, size: "62.1×82.8×52.1 mm", angle: 67.1 },
  { id: "H05A_右后脑", region: "右后脑", segment: "顶段", volume: 5.18, size: "69.6×42.2×63 mm", angle: 75.0 },
  { id: "H05B_右后脑", region: "右后脑", segment: "中段", volume: 8.96, size: "49.8×77.9×77.5 mm", angle: 69.9 },
  { id: "H05C_右后脑", region: "右后脑", segment: "发尾段", volume: 11.69, size: "48×89×80.9 mm", angle: 69.9 },
  { id: "H06A_右后侧", region: "右后侧", segment: "顶段", volume: 3.4, size: "65.2×31.5×59.5 mm", angle: 74.5 },
  { id: "H06B_右后侧", region: "右后侧", segment: "中段", volume: 15.79, size: "56.2×106.2×87.2 mm", angle: 66.7 },
  { id: "H06C_右后侧", region: "右后侧", segment: "发尾段", volume: 9.82, size: "37.9×111.6×88.9 mm", angle: 67.9 },
  { id: "H07A_右侧长刘海", region: "右侧长刘海", segment: "顶段", volume: 1.47, size: "39.6×25.3×64 mm", angle: 82.7 },
  { id: "H07B_右侧长刘海", region: "右侧长刘海", segment: "中段", volume: 3.72, size: "40×56.5×55.3 mm", angle: 77.9 },
  { id: "H07C_右侧长刘海", region: "右侧长刘海", segment: "发尾段", volume: 4.61, size: "38.6×68.2×32.4 mm", angle: 77.8 },
  { id: "H08A_遮眼刘海外侧", region: "遮眼刘海外侧", segment: "顶段", volume: 1.4, size: "23.5×26.5×71 mm", angle: 82.9 },
  { id: "H08B_遮眼刘海外侧", region: "遮眼刘海外侧", segment: "中段", volume: 2.96, size: "30.7×54.1×42.6 mm", angle: 79.1 },
  { id: "H08C_遮眼刘海外侧", region: "遮眼刘海外侧", segment: "发尾段", volume: 3.9, size: "42.5×72.6×18.8 mm", angle: 78.7 },
  { id: "H09A_遮眼刘海内侧", region: "遮眼刘海内侧", segment: "顶段", volume: 1.51, size: "20.7×29.6×74.2 mm", angle: 83.2 },
  { id: "H09B_遮眼刘海内侧", region: "遮眼刘海内侧", segment: "中段", volume: 2.33, size: "30×64.6×62.1 mm", angle: 80.1 },
  { id: "H09C_遮眼刘海内侧", region: "遮眼刘海内侧", segment: "发尾段", volume: 3.58, size: "41.8×119.2×46 mm", angle: 79.5 },
  { id: "H10A_左侧短刘海", region: "左侧短刘海", segment: "顶段", volume: 1.21, size: "38.3×17×44.2 mm", angle: 80.7 },
  { id: "H10B_左侧短刘海", region: "左侧短刘海", segment: "中段", volume: 4.27, size: "68.5×94.5×35.3 mm", angle: 79.0 },
  { id: "H10C_左侧短刘海", region: "左侧短刘海", segment: "发尾段", volume: 4.75, size: "60.8×138.3×26 mm", angle: 78.7 },
];

// T01 弧形发束试片（先于正件单独试打）
export const TRIAL_PART = {
  id: "T01_弧形发束",
  vertices: 16936,
  triangles: 33868,
  volume: 3.336,
  size: "37.1×63.8×34.1 mm",
  angle: 45.2,
  radiusBound: 78.78,
  sampledRadius: 78.8,
  wall: "1.8 mm",
};

// 曲面试制门槛（来自试打与分片说明）
export const SURFACE_RULE = {
  minRadius: "R ≥ 70 mm",
  maxCurvature: "κ ≤ 0.0143 mm⁻¹",
  outerMinRadius: "≥ 80.58 mm",
  innerMinRadius: "≥ 78.78 mm",
  innerMaxCurvature: "≤ 0.01269 mm⁻¹",
  clearance: "1.30 mm",
};

export type ITrialPart = typeof TRIAL_PART;
export type ISurfaceRule = typeof SURFACE_RULE;

export const MOCK_PROFILES: IProfile[] = [
  {
    id: "p-lin",
    name: "林可",
    email: "lin@example.com",
    headCircumference: "55 cm",
    photo: asset("head-bald.png"),
    scan: "saved",
    photosCount: 0,
    source: "personal",
  },
  {
    id: "p-xiaohe",
    name: "小禾",
    email: "",
    headCircumference: "52 cm",
    photo: asset("wig-front.png"),
    scan: "pending",
    photosCount: 2,
    source: "personal",
  },
];

export const MOCK_PROJECTS: IProject[] = [
  {
    id: "prj-01",
    name: CURRENT.name,
    subject: CURRENT.subject,
    status: "plan",
    source: CURRENT.source,
    updatedAt: "今天 14:32",
    image: CURRENT.modelImage,
    version: CURRENT.version,
  },
  {
    id: "prj-02",
    name: "银灰短发",
    subject: "林可",
    status: "draft",
    source: "参考图 AI 生成",
    updatedAt: "今天 10:16",
    image: asset("wig-side.png"),
    version: "草稿",
  },
  {
    id: "prj-03",
    name: "夜色长卷发",
    subject: "林可",
    status: "assembling",
    source: "本地导入",
    updatedAt: "昨天 16:20",
    image: asset("wig-back.png"),
    version: "v1.0",
  },
];

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: "default" | "secondary" | "outline" | "destructive" }
> = {
  plan: { label: "待确认制造方案", tone: "default" },
  draft: { label: "草稿", tone: "outline" },
  pending: { label: "待确认造型", tone: "secondary" },
  printing: { label: "打印中", tone: "default" },
  assembling: { label: "待装配", tone: "secondary" },
};

export const ORDER_STATUS_META: Record<
  string,
  { label: string; tone: "default" | "secondary" | "success" | "warning" | "destructive" | "outline" }
> = {
  submitted: { label: "已提交", tone: "warning" },
  pending: { label: "待接单", tone: "warning" },
  printing: { label: "打印中", tone: "warning" },
  postprocess: { label: "后处理", tone: "secondary" },
  assembling: { label: "待装配", tone: "secondary" },
  done: { label: "已完成", tone: "success" },
};

export const orderStatusMeta = (status: string) =>
  ORDER_STATUS_META[status] ?? { label: status || "未知", tone: "secondary" as const };

export const MOCK_CART: ICartItem[] = [
  {
    id: "cart-01",
    projectName: CURRENT.name,
    subject: CURRENT.subject,
    headCircumference: CURRENT.headCircumference,
    material: CURRENT.material,
    slice: CURRENT.slice,
    version: CURRENT.version,
    eta: CURRENT.eta,
    price: 190,
    count: 1,
    precheck: true,
  },
];

export const MOCK_ORDER: IOrder = {
  id: "WD-0108",
  cloudTask: "CLD-0108",
  projectName: CURRENT.name,
  subject: CURRENT.subject,
  headCircumference: CURRENT.headCircumference,
  amount: 240,
  material: CURRENT.material,
  slice: CURRENT.slice,
  version: CURRENT.version,
  status: "printing",
  stage: 3,
  image: CURRENT.modelImage,
  eta: CURRENT.eta,
};

export const MOCK_COMMUNITY: ICommunityModel[] = [
  {
    id: "m-01",
    name: "石墨灰双卷发",
    author: "青禾造型工作室",
    version: "v1.2",
    image: asset("wig-front.png"),
    method: "混合制造",
    license: "许可可查",
    tags: ["双髻", "卷发"],
    likes: 128,
  },
  {
    id: "m-02",
    name: "银灰短发",
    author: "凌羽造型",
    version: "v2.0",
    image: asset("wig-side.png"),
    method: "曲面制造",
    license: "设备未知",
    tags: ["短发", "侧马尾"],
    likes: 86,
  },
  {
    id: "m-03",
    name: "夜色长卷发",
    author: "沙丘工作室",
    version: "v1.1",
    image: asset("wig-back.png"),
    method: "复杂发束",
    license: "作者声明",
    tags: ["长发", "翘发"],
    likes: 64,
  },
  {
    id: "m-04",
    name: "月白短卷",
    author: "白昼手作",
    version: "v1.0",
    image: asset("head-bald.png"),
    method: "平面零件",
    license: "许可待确认",
    tags: ["短发", "卷"],
    likes: 42,
  },
];

const toFavorite = (fav: { id: string; userId: string; model: ICommunityModel }): IFavoriteModel => ({
  id: fav.id,
  userId: fav.userId,
  modelId: fav.model.id,
  createdAt: "",
  name: fav.model.name,
  author: fav.model.author,
  version: fav.model.version,
  image: fav.model.image,
  method: fav.model.method,
  license: fav.model.license,
  tags: fav.model.tags,
  likes: fav.model.likes,
});

// 与后端种子收藏一致：fav-01→m-01，fav-02→m-04，fav-03→m-02。
export const MOCK_FAVORITES: IFavoriteModel[] = [
  toFavorite({ id: "fav-01", userId: "u-lin", model: MOCK_COMMUNITY[0] }),
  toFavorite({ id: "fav-02", userId: "u-lin", model: MOCK_COMMUNITY[3] }),
  toFavorite({ id: "fav-03", userId: "u-xiaohe", model: MOCK_COMMUNITY[1] }),
];

export const COMMUNITY_TAGS = [
  "推荐", "热门", "最新", "短发", "长发", "刘海", "翘发", "马尾", "双髻", "卷发",
];

export interface IDevice {
  id: string;
  name: string;
  model: string;
  mode: "已连接" | "离线配置" | "离线" | "连接失败";
  axis: string;
  nozzle: string;
  workspace: string;
  modes: string[];
  firmware: string;
}

export const MOCK_DEVICES: IDevice[] = [
  {
    id: "dev-p2s",
    name: "Bambu Lab P2S",
    model: "拓竹 P2S",
    mode: "离线配置",
    axis: "三轴 · 固定竖直姿态",
    nozzle: "0.4 mm",
    workspace: "256 × 256 × 256 mm",
    modes: ["平面切片", "高度场曲面路径"],
    firmware: "P2S 喷头测试配置",
  },
  {
    id: "dev-arm",
    name: "造·自研机械臂",
    model: "自研机械臂",
    mode: "离线",
    axis: "按实测轴数开放姿态",
    nozzle: "待标定",
    workspace: "待标定",
    modes: ["曲面路径"],
    firmware: "控制器待适配",
  },
  {
    id: "dev-custom",
    name: "其他自定义打印机",
    model: "自定义",
    mode: "离线",
    axis: "按设备能力配置",
    nozzle: "自定义",
    workspace: "自定义",
    modes: ["平面切片"],
    firmware: "离线模板",
  },
];

export interface ITaskRow {
  id: string;
  part: string;
  category: string;
  method: string;
  base: string;
  device: string;
  material: string;
  direction: string;
  depends: string;
  status: "就绪" | "待参数" | "待切片" | "结果过期" | "已完成" | "制造中" | "预检受阻";
}

export const MOCK_TASKS: ITaskRow[] = [
  {
    id: "H01A",
    part: "H01A 左后侧 · 顶段",
    category: "主体分片",
    method: "工装上曲面制造",
    base: "J-01 曲面工装",
    device: "Bambu Lab P2S",
    material: "哑光 TPU 90A",
    direction: "竖直固定",
    depends: "—",
    status: "就绪",
  },
  {
    id: "H01B",
    part: "H01B 左后侧 · 中段",
    category: "主体分片",
    method: "工装上曲面制造",
    base: "J-01 曲面工装",
    device: "Bambu Lab P2S",
    material: "哑光 TPU 90A",
    direction: "竖直固定",
    depends: "H01A",
    status: "待切片",
  },
  {
    id: "H08A",
    part: "H08A 遮眼刘海外侧 · 顶段",
    category: "刘海分片",
    method: "工装上曲面制造",
    base: "J-01 曲面工装",
    device: "Bambu Lab P2S",
    material: "哑光 TPU 90A",
    direction: "竖直固定",
    depends: "—",
    status: "待切片",
  },
  {
    id: "T01",
    part: "T01 弧形发束试片",
    category: "试片",
    method: "平面零件",
    base: "B-01 标准平台",
    device: "Bambu Lab P2S",
    material: "TPU 90A",
    direction: "平面立放",
    depends: "—",
    status: "待参数",
  },
];

export type RiskVerdict = "未验证·阻断" | "需调整" | "当前规则通过" | "不适用" | "已过期" | "未计算";

export interface IRisk {
  id: string;
  part: string;
  check: string;
  reason: string;
  verdict: RiskVerdict;
  fix: string;
}

export const MOCK_RISKS: IRisk[] = [
  {
    id: "R-01",
    part: "H06B 右后侧 · 中段",
    check: "喷头几何与深夹角",
    reason: "大面与平台夹角 66.7°，当前规则缺少喷头外形来源，夹角未标定。",
    verdict: "未验证·阻断",
    fix: "返回设备配置 / 可制造性分析",
  },
  {
    id: "R-02",
    part: "H01B 左后侧 · 中段",
    check: "基底坐标与标定",
    reason: "换夹后实物校准未复核，坐标标定状态未知。",
    verdict: "需调整",
    fix: "返回曲面匹配与定位",
  },
  {
    id: "R-03",
    part: "H01A 左后侧 · 顶段",
    check: "网格与重叠检查",
    reason: "当前规则下网格闭合、无自交与重叠。",
    verdict: "当前规则通过",
    fix: "—",
  },
  {
    id: "R-04",
    part: "分片接缝",
    check: "连接与装配关系",
    reason: "分片搭接边与接缝强度需先由 T01 试片实验确认。",
    verdict: "未验证·阻断",
    fix: "返回连接结构编辑",
  },
  {
    id: "R-05",
    part: "整顶假发",
    check: "许可适用范围",
    reason: "参考图与造型仅用于本次个人定制，许可快照已记录。",
    verdict: "当前规则通过",
    fix: "—",
  },
];

export const STAGES = [
  { key: "model", label: "获取模型" },
  { key: "fit", label: "适配与确认造型" },
  { key: "plan", label: "确认制造方案" },
  { key: "slice", label: "切片与风险检查" },
  { key: "make", label: "制造或下单" },
  { key: "assemble", label: "装配与归档" },
] as const;
