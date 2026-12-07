import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { ASSEMBLY_PART_URLS } from "@/three/assembly";
import { cn } from "@/lib/utils";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];

const SCENES = ["从零制作", "已有发片", "复杂造型", "自主配置"];

const CANDS = [
  { key: "A", name: "工装上曲面制造", status: "待确认", variant: "outline" as const, desc: "在实际工装上面形成贴头模块，脱模后移除工装。" },
  { key: "B", name: "已有发片上曲面制造", status: "缺实体资料", variant: "warning" as const, desc: "需先确认已有发片、固定方式与是否留在成品。" },
  { key: "C", name: "混合制造", status: "当前候选", variant: "default" as const, desc: "贴头模块沿曲面加工，独立发束可走平面任务。" },
];

export default function CandidatesPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [scene, setScene] = useState("从零制作");
  const [c, setC] = useState("C");

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab="方案总览"
      onTab={() => navigate("/plan")}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="比较制造候选">
            <p className="font-medium">输入场景</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SCENES.map((s) => (
                <button key={s} type="button" onClick={() => setScene(s)}
                  className={cn("rounded-md border px-3 py-1.5 text-sm", scene === s ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{s}</button>
              ))}
            </div>
          </WorkspacePanel>
          <WorkspacePanel title="制造方式">
            <div className="space-y-3">
              {CANDS.map((x) => (
                <button key={x.key} type="button" onClick={() => setC(x.key)}
                  className={cn("w-full rounded-lg border p-3 text-left", c === x.key ? "border-primary/50 bg-accent/20" : "border-border")}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{x.key} · {x.name}</span>
                    <Badge variant={x.variant}>{x.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{x.desc}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-xs">
              <p className="font-medium text-foreground">依据与未确认项</p>
              <p className="mt-1 text-muted-foreground">当前依据：造型结构与设备候选。材料附着、脱模与装夹需评估。</p>
            </div>
          </WorkspacePanel>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">采用后预览版本影响</span>
            <Button onClick={() => navigate("/plan/partition")}>比较并采用</Button>
          </div>
        </div>
      }
    >
      <Viewport label="候选视窗" className="h-full">
        <ModelViewer srcs={ASSEMBLY_PART_URLS} className="absolute inset-0" color="#95b4cc" autoRotate />
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">比较制造候选 · 可拖拽旋转</span>
      </Viewport>
    </WorkspaceShell>
  );
}
