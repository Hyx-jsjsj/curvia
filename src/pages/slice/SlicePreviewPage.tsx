import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import TraceViewer, { type TraceRange } from "@/components/three/TraceViewer";
import { useApp } from "@/context/useApp";
import { cn } from "@/lib/utils";

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

const FALLBACK_TRACE = "/three/default.json";
const FALLBACK_TRIAL = "/three/T01.stl";

type TaskKey = "surface" | "plane";

const TASKS: { key: TaskKey; op: string; mode: string; base: string; material: string }[] = [
  { key: "surface", op: "H01A 左后侧 · 顶段", mode: "多层曲面切片", base: "J-01 曲面工装", material: "38 g" },
  { key: "plane", op: "T01 弧形发束试片", mode: "平面切片", base: "B-01 标准平台", material: "12 g" },
];

function fmt(n: number | undefined, digits = 0) {
  return n == null ? "—" : Number(n).toLocaleString(undefined, { maximumFractionDigits: digits });
}

export default function SlicePreviewPage() {
  const navigate = useNavigate();
  const { sliceJob, modelAssets } = useApp();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("切片预览");
  const [taskKey, setTaskKey] = useState<TaskKey>("surface");
  const [activeLayer, setActiveLayer] = useState<number | null>(null);
  const [ranges, setRanges] = useState<TraceRange[]>([]);

  const task = TASKS.find((t) => t.key === taskKey)!;
  const trial = modelAssets.find((a) => a.kind === "trial");
  const traceUrl = sliceJob?.traceUrl || FALLBACK_TRACE;
  const stats = sliceJob?.stats ?? {};
  const registration = (sliceJob?.registration ?? {}) as Record<string, number>;

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="切片结果预览">
            <div className="mb-3 flex gap-2">
              {TASKS.map((t) => (
                <button key={t.key} type="button" onClick={() => setTaskKey(t.key)}
                  className={cn("rounded-md border px-2.5 py-1 text-xs", taskKey === t.key ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>
                  {t.op}
                </button>
              ))}
            </div>
            <div className="divide-y text-sm">
              <InfoRow label="零件 / 工序" value={task.op} />
              <InfoRow label="模式" value={task.mode} />
              <InfoRow label="基底" value={task.base} />
              <InfoRow label="结果版本" value={sliceJob?.version ?? "SL-v06"} />
            </div>
          </WorkspacePanel>

          <WorkspacePanel title="轨迹统计">
            <div className="divide-y text-sm">
              <InfoRow label="采样点" value={fmt(sliceJob?.sampled)} />
              <InfoRow label="可用点" value={fmt(sliceJob?.usable)} />
              <InfoRow label="未支撑点" value={fmt(sliceJob?.unsupported)} />
              <InfoRow label="路径段数" value={fmt(stats.segments)} />
              <InfoRow label="路径长度" value={stats.lengthMm ? `${fmt(stats.lengthMm, 1)} mm` : "—"} />
              <InfoRow label="耗材估算" value={stats.filamentMm ? `${fmt(stats.filamentMm, 1)} mm` : task.material} />
              <InfoRow label="层高范围" value={stats.minZ != null && stats.maxZ != null ? `${fmt(stats.minZ, 2)}–${fmt(stats.maxZ, 2)} mm` : "—"} />
              <InfoRow label="配准覆盖" value={registration.coverage != null ? `${fmt(registration.coverage, 2)}%` : "—"} />
            </div>
          </WorkspacePanel>

          <WorkspacePanel title="分层查看">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveLayer(null)}
                className={cn("rounded-md border px-2.5 py-1 text-xs", activeLayer === null ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
              >
                全部
              </button>
              {ranges.map((r) => (
                <button
                  key={r.layer}
                  type="button"
                  onClick={() => setActiveLayer(r.layer)}
                  className={cn("rounded-md border px-2.5 py-1 text-xs", activeLayer === r.layer ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
                >
                  L{String(r.layer).padStart(2, "0")}
                </button>
              ))}
              {ranges.length === 0 && (
                <span className="text-xs text-muted-foreground">轨迹已加载，可拖拽旋转查看整体路径。</span>
              )}
            </div>
          </WorkspacePanel>

          <WorkspacePanel title="状态与来源">
            {sliceJob && !sliceJob.machineReady && (
              <div className="mb-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs">
                <p className="font-medium text-warning">当前轨迹不能送机</p>
                {sliceJob.warnings.length > 0 && (
                  <ul className="mt-1 list-disc pl-4 text-muted-foreground">
                    {sliceJob.warnings.map((w) => <li key={w}>{w}</li>)}
                  </ul>
                )}
              </div>
            )}
            <InfoRow label="来源" value="当前切片结果 · 预计算轨迹" />
          </WorkspacePanel>

          <div className="flex justify-end">
            <Button onClick={() => navigate("/slice/precheck")}>打开最终预检</Button>
          </div>
        </div>
      }
    >
      <Viewport label="轨迹预览" className="h-full">
        {taskKey === "surface" ? (
          <TraceViewer
            traceUrl={traceUrl}
            activeLayer={activeLayer}
            onJob={(j) => setRanges(j.ranges)}
            className="absolute inset-0"
          />
        ) : (
          <ModelViewer src={trial?.meshUrl || FALLBACK_TRIAL} className="absolute inset-0" color="#c9a06a" />
        )}
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
          {task.op} · {task.mode} · {sliceJob?.version ?? "SL-v06"}
        </span>
      </Viewport>
    </WorkspaceShell>
  );
}
