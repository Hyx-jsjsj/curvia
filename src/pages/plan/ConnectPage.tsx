import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import ModelViewer from "@/components/three/ModelViewer";
import { ASSEMBLY_PART_URLS } from "@/three/assembly";
import { cn } from "@/lib/utils";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];
const ROUTE: Record<string, string> = {
  方案总览: "/plan", 假发拆分: "/plan/partition", 逐件制造: "/plan/tasks",
  基底与定位: "/plan/base", 连接与装配: "/plan/connect", 工装设计: "/plan/tooling", 风险中心: "/plan/analysis",
};

const STRUCTURES = ["分片搭接边", "独立片状", "镂空网格", "骨架连接", "可选壳体", "使用已有结构"];

const ROLES = [
  { obj: "H-02 数字头模", role: "设计参考" },
  { obj: "J-01 实体工装", role: "承载，脱模后移除" },
  { obj: "H01A 左后侧 · 顶段", role: "制造，留在成品" },
  { obj: "H08A 遮眼刘海外侧", role: "制造，装配到成品" },
];

const JOINTS = [
  { id: "C-01", a: "H01A 左后侧 · 顶段", b: "H02A 左后脑 · 顶段", type: "搭接边" },
  { id: "C-02", a: "H01A 左后侧 · 顶段", b: "H01B 左后侧 · 中段", type: "段间定位槽" },
  { id: "C-03", a: "H08A 遮眼刘海外侧", b: "H09A 遮眼刘海内侧", type: "搭接边" },
];

export default function ConnectPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("连接与装配");
  const [structure, setStructure] = useState("分片搭接边");
  const [sel, setSel] = useState(JOINTS[0].id);
  const joint = JOINTS.find((j) => j.id === sel) ?? JOINTS[0];

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="假发模块与佩戴结构">
            <p className="mb-2 text-xs font-medium text-muted-foreground">结构方案</p>
            <div className="flex flex-wrap gap-2">
              {STRUCTURES.map((s) => (
                <button key={s} type="button" onClick={() => setStructure(s)}
                  className={cn("rounded-md border px-2.5 py-1.5 text-xs", structure === s ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>
                  {s}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <span className="text-sm">佩戴结构</span>
                <Select defaultValue="onepiece">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="onepiece">分片沿曲面整体搭接</SelectItem>
                    <SelectItem value="separate">分片与承载工装分离</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">复杂发束</span>
                <Select defaultValue="independent">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="independent">独立制造与安装</SelectItem>
                    <SelectItem value="integrated">随主体一体成型</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <p className="mt-4 mb-2 text-xs font-medium text-muted-foreground">对象角色与去向</p>
            <div className="divide-y text-sm">
              {ROLES.map((r) => <InfoRow key={r.obj} label={r.obj} value={r.role} />)}
            </div>

            <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-sm">
              <p className="font-medium text-foreground">固定方式待确认</p>
              <p className="mt-1 text-muted-foreground">材料厚度、公差与脱模来源需在项目中记录。</p>
            </div>
          </WorkspacePanel>

          <WorkspacePanel title={`连接接口 · ${joint.id}`}>
            <div className="space-y-2">
              {JOINTS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => setSel(j.id)}
                  className={cn("w-full rounded-lg border p-3 text-left", sel === j.id ? "border-primary/40 bg-accent/20" : "border-border")}
                >
                  <div className="flex justify-between font-medium"><span>{j.id}</span><span className="text-xs text-muted-foreground">{j.type}</span></div>
                  <p className="mt-1 text-xs text-muted-foreground">{j.a} ↔ {j.b}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 divide-y text-sm">
              <InfoRow label="A 零件" value={joint.a} />
              <InfoRow label="B 零件" value={joint.b} />
              <InfoRow label="连接方式" value={joint.type} />
              <InfoRow label="尺寸 / 间隙" value="待实验确认" />
              <InfoRow label="公差来源" value="未标定" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">粘接或热连接仅作为待实验选择，不默认所有材料适用；接口关联成品零件而非工装。</p>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm">预览高亮</Button>
              <Button size="sm" onClick={() => navigate("/plan/tooling")}>保存并应用</Button>
            </div>
          </WorkspacePanel>
        </div>
      }
    >
      <Viewport label="结构视窗" className="h-full">
        <ModelViewer srcs={ASSEMBLY_PART_URLS} className="absolute inset-0" color="#95b4cc" />
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">假发模块与佩戴结构 · {structure} · 可拖拽旋转</span>
      </Viewport>
    </WorkspaceShell>
  );
}
