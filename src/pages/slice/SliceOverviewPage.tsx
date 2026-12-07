import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { ASSEMBLY_PART_URLS } from "@/three/assembly";
import { useApp } from "@/context/useApp";
import { cn } from "@/lib/utils";
import type { RiskVerdict } from "@/data/types";

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

const STEPS = [
  { key: "基础参数", route: "/slice/params", desc: "设备、材料与曲面参数", state: "done" as const },
  { key: "计算切片", route: "/slice/compute", desc: "生成曲面与平面轨迹", state: "done" as const },
  { key: "切片预览", route: "/slice/preview", desc: "按层 / 区域核对路径", state: "done" as const },
  { key: "最终预检", route: "/slice/precheck", desc: "风险检查与发送条件", state: "review" as const },
  { key: "文件导出", route: "/slice/export", desc: "项目包与轨迹导出", state: "locked" as const },
];

const VERDICT_TONE: Record<RiskVerdict, "default" | "secondary" | "outline" | "destructive" | "warning" | "success"> = {
  "未验证·阻断": "destructive",
  "需调整": "warning",
  "当前规则通过": "success",
  "不适用": "outline",
  "已过期": "secondary",
  "未计算": "secondary",
};

const STEP_STYLE: Record<"done" | "review" | "locked", string> = {
  done: "border-border",
  review: "border-primary/40 bg-accent/10",
  locked: "border-border opacity-60",
};

export default function SliceOverviewPage() {
  const navigate = useNavigate();
  const { risks, sliceParts, trialPart, surfaceRule, current } = useApp();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");

  const blocked = risks.filter((r) => r.verdict === "未验证·阻断").length;
  const adjusting = risks.filter((r) => r.verdict === "需调整").length;
  const passed = risks.filter((r) => r.verdict === "当前规则通过").length;

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab=""
      onTab={(t) => navigate(ROUTE[t])}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="当前方案">
            <div className="divide-y text-sm">
              <InfoRow label="造型" value={current.name} strong />
              <InfoRow label="版本" value={current.version} />
              <InfoRow label="材料" value={current.material} />
              <InfoRow label="分片" value={current.slice} />
              <InfoRow label="成品零件" value={`${sliceParts.length} 片`} />
            </div>
          </WorkspacePanel>

          <WorkspacePanel
            title="风险检查"
            action={
              blocked > 0 ? <Badge variant="destructive">{blocked} 项阻断</Badge> : <Badge variant="success">可放行</Badge>
            }
          >
            <div className="mb-3 flex gap-3 text-xs text-muted-foreground">
              <span>阻断 <span className="text-destructive">{blocked}</span></span>
              <span>需调整 <span className="text-warning">{adjusting}</span></span>
              <span>通过 <span className="text-success">{passed}</span></span>
            </div>
            <div className="space-y-2">
              {risks.slice(0, 5).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => navigate("/slice/precheck")}
                  className="w-full rounded-lg border border-border p-3 text-left hover:border-primary/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{r.check}</span>
                    <Badge variant={VERDICT_TONE[r.verdict]}>{r.verdict}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{r.part}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 flex justify-end">
              <Button variant="ghost" size="sm" className="text-primary" onClick={() => navigate("/slice/precheck")}>
                进入最终预检
              </Button>
            </div>
          </WorkspacePanel>

          <WorkspacePanel title="试片与表面规则">
            <div className="divide-y text-sm">
              <InfoRow label="试片" value={trialPart?.id ?? "T01 弧形发束"} />
              {trialPart && <InfoRow label="试片尺寸" value={trialPart.size} />}
              {trialPart && <InfoRow label="壁厚" value={trialPart.wall} />}
              {surfaceRule && <InfoRow label="最小半径" value={surfaceRule.minRadius} />}
              {surfaceRule && <InfoRow label="最大曲率" value={surfaceRule.maxCurvature} />}
              {surfaceRule && <InfoRow label="安全距离" value={surfaceRule.clearance} />}
            </div>
          </WorkspacePanel>
        </div>
      }
    >
      <div className="flex h-full flex-col gap-4">
        <Viewport label="切片工作台" className="flex-1">
          <ModelViewer srcs={ASSEMBLY_PART_URLS} className="absolute inset-0" color="#95b4cc" autoRotate />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
            切片与风险检查 · {current.version} · 可拖拽旋转
          </span>
        </Viewport>

        <div className="grid grid-cols-5 gap-3">
          {STEPS.map((step, i) => (
            <button
              key={step.key}
              type="button"
              disabled={step.state === "locked"}
              onClick={() => navigate(step.route)}
              className={cn("rounded-xl border bg-card p-3 text-left transition-colors", STEP_STYLE[step.state])}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">步骤 {i + 1}</span>
                {step.state === "done" && <span className="text-success">✓</span>}
                {step.state === "review" && <Badge variant="warning">待复核</Badge>}
                {step.state === "locked" && <span className="text-xs text-muted-foreground">锁定</span>}
              </div>
              <p className="mt-2 text-sm font-medium">{step.key}</p>
              <p className="mt-1 text-xs text-muted-foreground">{step.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}
