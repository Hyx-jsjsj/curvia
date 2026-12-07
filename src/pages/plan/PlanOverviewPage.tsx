import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { ASSEMBLY_PART_URLS } from "@/three/assembly";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];

const TAB_ROUTE: Record<string, string> = {
  方案总览: "/plan",
  假发拆分: "/plan/partition",
  逐件制造: "/plan/tasks",
  基底与定位: "/plan/base",
  连接与装配: "/plan/connect",
  工装设计: "/plan/tooling",
  风险中心: "/plan/analysis",
};

export default function PlanOverviewPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("方案总览");

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(TAB_ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="确认制造方案">
            <p className="text-sm font-medium">项目与候选</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-medium">曲面分片方案 P2S</span>
              <Badge variant="warning">待确认</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">10 束 × 3 段共 30 片主体，沿头围编号；先单独试打 T01 弧形发束验证曲面与壁厚。</p>
            <div className="mt-3 divide-y text-sm">
              <InfoRow label="方案版本" value="PLAN-v03" />
              <InfoRow label="成品零件" value="30 片 · 10 束 × 3 段" />
              <InfoRow label="试片" value="T01 弧形发束 · 不进入成品" />
            </div>
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => navigate("/plan/candidates")}>
              比较 3 个候选
            </button>
          </WorkspacePanel>

          <WorkspacePanel title="任务与风险">
            <div className="divide-y text-sm">
              <InfoRow label="造型 / 适配" value="v03 / FIT-v02" />
              <InfoRow label="逐件制造" value="30 片工序草案" />
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">安全风险</span>
                <Badge variant="warning">2 项待复核</Badge>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate("/plan/tasks")}>逐件制造</Button>
              <Button variant="ghost" size="sm" className="text-primary" onClick={() => navigate("/plan/analysis")}>风险中心</Button>
            </div>
          </WorkspacePanel>

          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs">
            <p className="font-medium">保留手动修改</p>
            <p className="mt-1 text-muted-foreground">当前存在自定义分割线。重新推荐前先比较差异。</p>
          </div>

          <div className="flex items-center justify-between">
            <button type="button" className="text-sm text-primary hover:underline" onClick={() => navigate("/model/preview")}>可回到造型编辑</button>
            <Button onClick={() => navigate("/plan/partition")}>确认候选方案</Button>
          </div>
        </div>
      }
    >
      <Viewport label="方案预览" className="h-full">
        <ModelViewer srcs={ASSEMBLY_PART_URLS} className="absolute inset-0" color="#95b4cc" autoRotate />
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">制造方案预览 · v03 · 可拖拽旋转 / 滚轮缩放</span>
        <span className="absolute bottom-3 left-3 flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-chart-1" />成品模块</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-chart-4" />独立发束</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-muted" />参考 / 承载对象</span>
        </span>
      </Viewport>
    </WorkspaceShell>
  );
}
