/** 30 片主体分片静态网格：H01–H10 × A/B/C（顶段/中段/发尾段），与 public/three 下 STL 一一对应。 */
const ROWS = ["A", "B", "C"] as const;

export const ASSEMBLY_PART_URLS: string[] = Array.from({ length: 10 }, (_, r) => {
  const code = `H${String(r + 1).padStart(2, "0")}`;
  return ROWS.map((seg) => `/three/${code}${seg}.stl`);
}).flat();

/** 头部基底/承载网格（切片、设备阶段的承载对象）。 */
export const BASE_MESH_URL = "/three/original.stl";

/** 按分片编号取网格路径，如 partCode("H08A") => "/three/H08A.stl"。 */
export const partMeshUrl = (code: string) => `/three/${code}.stl`;
