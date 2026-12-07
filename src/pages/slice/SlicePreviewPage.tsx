import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import { Progress } from "@/components/ui/progress";
import { asset } from "@/data/mock";
import { cn } from "@/lib/utils";
import { Play, Pause } from "lucide-react";

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

const VIEWS = ["按层", "按区域", "按速度", "按顺序"];

const TASKS = [
  { key: "surface", op: "H01A 左后侧 · 顶段", mode: "多层曲面切片", base: "J-01 曲面工装", material: "38 g", legend: ["挤出轨迹", "分区边界", "曲面基底"] },
  { key: "plane", op: "T01 弧形发束试片", mode: "平面切片", base: "B-01 标准平台", material: "12 g", legend: ["平面挤出", "层级边界", "标准平台"] },
];

export default function SlicePreviewPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("切片预览");
  const [view, setView] = useState("按层");
  const [playing, setPlaying] = useState(false);
  const [taskKey, setTaskKey] = useState<"surface" | "plane">("surface");
  const task = TASKS.find((t) => t.key === taskKey)!;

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
                <button key={t.key} type="button" onClick={() => setTaskKey(t.key as "surface" | "plane")}
                  className={cn("rounded-md border px-2.5 py-1 text-xs", taskKey === t.key ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>
                  {t.op.split(" / ")[1]}
                </button>
              ))}
            </div>
            <div className="divide-y text-sm">
              <InfoRow label="零件 / 工序" value={task.op} />
              <InfoRow label="模式" value={task.mode} />
              <InfoRow label="基底" value={task.base} />
              <InfoRow label="结果版本" value="SL-v06" />
            </div>
          </WorkspacePanel>
          <WorkspacePanel title="查看轨迹">
            <div className="flex gap-2">
              {VIEWS.map((v) => (
                <button key={v} type="button" onClick={() => setView(v)}
                  className={cn("rounded-md border px-2.5 py-1 text-xs", view === v ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{v}</button>
              ))}
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground"><span>显示层</span><span>04 / 16</span></div>
              <Progress value={25} className="mt-1" />
            </div>
            <div className="mt-3 flex gap-2">
              <button className="rounded-md border border-border px-2.5 py-1 text-xs">单层</button>
              <button className="rounded-md border border-border px-2.5 py-1 text-xs">多层</button>
              <button className="rounded-md border border-border px-2.5 py-1 text-xs">显示空移</button>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground"><span>路径顺序</span><span>段 21 / 48</span></div>
              <Progress value={44} className="mt-1" />
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause className="size-4" /> : <Play className="size-4" />} {playing ? "暂停" : "高亮播放"}
              </Button>
            </div>
          </WorkspacePanel>
          <WorkspacePanel title="预估与来源">
            <InfoRow label="耗材估算" value={task.material} />
            <InfoRow label="来源" value="当前切片结果 · 估计" />
          </WorkspacePanel>
          <div className="flex justify-end">
            <Button onClick={() => navigate("/slice/precheck")}>打开最终预检</Button>
          </div>
        </div>
      }
    >
      <Viewport image={asset("model-blue.png")} label="轨迹预览" className="h-full">
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">{task.op.split(" / ")[1]} · {task.mode} · SL-v06</span>
        <span className="absolute bottom-3 left-3 flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-chart-1" />{task.legend[0]}</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-chart-4" />{task.legend[1]}</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-muted" />{task.legend[2]}</span>
        </span>
      </Viewport>
    </WorkspaceShell>
  );
}
