// 种子数据：与前端 src/data/mock.ts 保持一致。图片存应用内相对路径 /images/<file>。

export const USERS = [
  { id: "u-lin", name: "林可", email: "lin@example.com", role: "user" },
  { id: "u-xiaohe", name: "小禾", email: "xiaohe@example.com", role: "user" },
];

// 内置单一商户账号（原型简化：不落密码哈希，仅按账号识别角色）
export const ADMIN = { id: "u-admin", name: "曲造商户后台", email: "admin@curvia.local", role: "merchant" };

export const PROFILES = [
  {
    id: "p-lin",
    user_id: "u-lin",
    name: "林可",
    email: "lin@example.com",
    headCircumference: "55 cm",
    photo: "/images/head-bald.png",
    scan: "saved",
    photosCount: 0,
    source: "personal",
  },
  {
    id: "p-xiaohe",
    user_id: "u-xiaohe",
    name: "小禾",
    email: "",
    headCircumference: "52 cm",
    photo: "/images/wig-front.png",
    scan: "pending",
    photosCount: 2,
    source: "personal",
  },
];

export const PROJECTS = [
  {
    id: "prj-01",
    userId: "u-xiaohe",
    name: "蓝色短发 · 遮眼刘海",
    subject: "小禾",
    status: "plan",
    source: "参考图 AI 生成",
    updatedAt: "今天 14:32",
    image: "/images/model-blue.png",
    version: "v03",
  },
  {
    id: "prj-02",
    userId: "u-lin",
    name: "银灰短发",
    subject: "林可",
    status: "draft",
    source: "参考图 AI 生成",
    updatedAt: "今天 10:16",
    image: "/images/wig-side.png",
    version: "草稿",
  },
  {
    id: "prj-03",
    userId: "u-lin",
    name: "夜色长卷发",
    subject: "林可",
    status: "assembling",
    source: "本地导入",
    updatedAt: "昨天 16:20",
    image: "/images/wig-back.png",
    version: "v1.0",
  },
];

export const CART = [
  {
    id: "cart-01",
    userId: "u-xiaohe",
    projectName: "蓝色短发 · 遮眼刘海",
    subject: "小禾",
    headCircumference: "52 cm",
    material: "哑光 TPU 90A",
    slice: "方案 P2S · 30 片",
    version: "v03",
    eta: "96 小时",
    price: 190,
    count: 1,
    precheck: true,
  },
];

export const ORDER = {
  id: "WD-0108",
  userId: "u-xiaohe",
  cloudTask: "CLD-0108",
  projectName: "蓝色短发 · 遮眼刘海",
  subject: "小禾",
  headCircumference: "52 cm",
  amount: 240,
  material: "哑光 TPU 90A",
  slice: "方案 P2S · 30 片",
  version: "v03",
  status: "printing",
  stage: 3,
  image: "/images/model-blue.png",
  eta: "96 小时",
};

export const COMMUNITY = [
  { id: "m-01", userId: "u-lin", name: "石墨灰双卷发", author: "青禾造型工作室", version: "v1.2", image: "/images/wig-front.png", method: "混合制造", license: "许可可查", tags: ["双髻", "卷发"], likes: 128 },
  { id: "m-02", userId: "u-xiaohe", name: "银灰短发", author: "凌羽造型", version: "v2.0", image: "/images/wig-side.png", method: "曲面制造", license: "设备未知", tags: ["短发", "侧马尾"], likes: 86 },
  { id: "m-03", userId: "u-lin", name: "夜色长卷发", author: "沙丘工作室", version: "v1.1", image: "/images/wig-back.png", method: "复杂发束", license: "作者声明", tags: ["长发", "翘发"], likes: 64 },
  { id: "m-04", userId: "u-xiaohe", name: "月白短卷", author: "白昼手作", version: "v1.0", image: "/images/head-bald.png", method: "平面零件", license: "许可待确认", tags: ["短发", "卷"], likes: 42 },
];

export const FAVORITES = [
  { id: "fav-01", userId: "u-lin", modelId: "m-01" },
  { id: "fav-02", userId: "u-lin", modelId: "m-04" },
  { id: "fav-03", userId: "u-xiaohe", modelId: "m-02" },
];

export const DEVICES = [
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

export const TASKS = [
  { id: "H01A", part: "H01A 左后侧 · 顶段", category: "主体分片", method: "工装上曲面制造", base: "J-01 曲面工装", device: "Bambu Lab P2S", material: "哑光 TPU 90A", direction: "竖直固定", depends: "—", status: "就绪" },
  { id: "H01B", part: "H01B 左后侧 · 中段", category: "主体分片", method: "工装上曲面制造", base: "J-01 曲面工装", device: "Bambu Lab P2S", material: "哑光 TPU 90A", direction: "竖直固定", depends: "H01A", status: "待切片" },
  { id: "H08A", part: "H08A 遮眼刘海外侧 · 顶段", category: "刘海分片", method: "工装上曲面制造", base: "J-01 曲面工装", device: "Bambu Lab P2S", material: "哑光 TPU 90A", direction: "竖直固定", depends: "—", status: "待切片" },
  { id: "T01", part: "T01 弧形发束试片", category: "试片", method: "平面零件", base: "B-01 标准平台", device: "Bambu Lab P2S", material: "TPU 90A", direction: "平面立放", depends: "—", status: "待参数" },
];

export const RISKS = [
  { id: "R-01", part: "H06B 右后侧 · 中段", check: "喷头几何与深夹角", reason: "大面与平台夹角 66.7°，当前规则缺少喷头外形来源，夹角未标定。", verdict: "未验证·阻断", fix: "返回设备配置 / 可制造性分析" },
  { id: "R-02", part: "H01B 左后侧 · 中段", check: "基底坐标与标定", reason: "换夹后实物校准未复核，坐标标定状态未知。", verdict: "需调整", fix: "返回曲面匹配与定位" },
  { id: "R-03", part: "H01A 左后侧 · 顶段", check: "网格与重叠检查", reason: "当前规则下网格闭合、无自交与重叠。", verdict: "当前规则通过", fix: "—" },
  { id: "R-04", part: "分片接缝", check: "连接与装配关系", reason: "分片搭接边与接缝强度需先由 T01 试片实验确认。", verdict: "未验证·阻断", fix: "返回连接结构编辑" },
  { id: "R-05", part: "整顶假发", check: "许可适用范围", reason: "参考图与造型仅用于本次个人定制，许可快照已记录。", verdict: "当前规则通过", fix: "—" },
];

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

export const SURFACE_RULE = {
  minRadius: "R ≥ 70 mm",
  maxCurvature: "κ ≤ 0.0143 mm⁻¹",
  outerMinRadius: "≥ 80.58 mm",
  innerMinRadius: "≥ 78.78 mm",
  innerMaxCurvature: "≤ 0.01269 mm⁻¹",
  clearance: "1.30 mm",
};

export const CURRENT_PROJECT = {
  name: "蓝色短发 · 遮眼刘海",
  description: "天空蓝短发，单侧遮眼长刘海，右侧粉绳发饰；按多视图参考还原包脸轮廓与发尾起伏。",
  subject: "小禾",
  headCircumference: "52 cm",
  version: "v03",
  source: "参考图 AI 生成",
  refImage: "/images/ref-rem.jpg",
  modelImage: "/images/model-blue.png",
  partitionImage: "/images/partition-blue.png",
  trialImage: "/images/trial-front.png",
  trialSideImage: "/images/trial-side.png",
  sliceLabel: "方案 P2S · 30 片",
  material: "哑光 TPU 90A",
  partCount: 30,
  eta: "96 小时",
};

// 三维网格资产：大文件存前端 /three 静态目录，这里只放引用与几何统计。
export const ASSET_BASE = {
  id: "asset-base",
  code: "original",
  kind: "base",
  name: "曲面基底（34 号网格）",
  meshUrl: "/three/original.stl",
  vertices: 0,
  triangles: 33572,
  volumeCm3: 0,
  sizeMm: "95×110×112 mm",
  angle: 0,
  source: "离线配准基底 · 数字配准证据",
};

export const ASSET_TRIAL = {
  id: "asset-t01",
  code: "T01",
  kind: "trial",
  name: "弧形发束试片 T01",
  meshUrl: "/three/T01.stl",
  vertices: 0,
  triangles: 33868,
  volumeCm3: 3.336,
  sizeMm: "37.1×63.8×34.1 mm",
  angle: 45.2,
  source: "独立试片 · 非刚性贴合需设计复核",
};

// 切片/轨迹结果：轨迹 JSON 本体走静态目录，库存统计、配准与状态。
export const SLICE_JOB = {
  id: "job-default",
  label: "六层曲面轨迹 · 默认参数",
  version: "SL-v06",
  traceUrl: "/three/default.json",
  edgeUrl: "/three/edge.json",
  registration: {
    frame: "90.gcode.3mf / plate_1 / mm / XYZ",
    source: "T01.stl",
    coverage: 97.46,
    usable: 82.68,
    rms: 0.0787,
  },
  stats: {
    lengthMm: 16039.81,
    timeS: 2004.98,
    filamentMm: 1671.72,
    segments: 47272,
    minZ: 2.4408,
    maxZ: 10.7168,
  },
  sampled: 29696,
  unsupported: 715,
  usable: 28366,
  machineReady: false,
  warnings: ["仅数字曲面贴合，未标定 A1", "当前输出不能送机"],
};
