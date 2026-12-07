import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { type RiskVerdict } from "@/data/mock";
import ModelViewer from "@/components/three/ModelViewer";
import { ASSEMBLY_PART_URLS } from "@/three/assembly";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

const TONE: Record<RiskVerdict, "destructive" | "warning" | "success" | "outline" | "secondary"> = {
  "未验证·阻断": "destructive",
  "需调整": "warning",
  "当前规则通过": "success",
  "不适用": "outline",
  "已过期": "secondary",
  "未计算": "secondary",
};

const FILTERS = ["全部", "阻断项", "未验证", "按零件筛选"];

export default function PrecheckPage() {
  const navigate = useNavigate();
  const { risks } = useApp();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("最终预检");
  const [filter, setFilter] = useState("全部");

  const blocked = risks.filter((r) => r.verdict === "未验证·阻断").length;
  const visible = risks.filter((r) => {
    if (filter === "阻断项") return r.verdict === "未验证·阻断";
    if (filter === "未验证") return r.verdict === "未验证·阻断" || r.verdict === "需调整";
    return true;
  });
  const blocker = risks.find((r) => r.verdict === "未验证·阻断");
  const adjuster = risks.find((r) => r.verdict === "需调整");

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="最终打印预检">
            <p className="mb-2 text-xs font-medium text-muted-foreground">输入与版本</p>
            <div className="divide-y text-sm">
              <InfoRow label="配置" value="CFG-v04 · 设备未连接" />
              <InfoRow label="几何来源" value="喷头外形缺失" />
              <InfoRow label="装夹方向" value="固定竖直候选" />
              <InfoRow label="分析规则" value="GEO-v02" />
              <InfoRow label="切片版本" value="SL-v06" />
            </div>
            <p className="mt-3 mb-2 text-xs font-medium text-muted-foreground">当前风险</p>
            {blocker ? (
              <div className="rounded-lg border border-border bg-secondary p-3 text-sm">
                <p className="font-medium text-foreground">{blocker.id} · {blocker.check}</p>
                <p className="mt-1 text-muted-foreground">{blocker.reason}</p>
              </div>
            ) : (
              <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm">
                <p className="font-medium text-success">未发现阻断项</p>
              </div>
            )}
            {adjuster && (
              <div className="mt-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
                <p className="font-medium text-warning">{adjuster.id} · {adjuster.check}</p>
                <p className="mt-1 text-muted-foreground">{adjuster.reason}</p>
              </div>
            )}
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => navigate("/plan/partition")}>
              比较调整方向与拆分建议
            </button>
          </WorkspacePanel>
        </div>
      }
    >
      <div className="flex h-full flex-col gap-4">
        <Viewport label="预检视窗" className="flex-1">
          <ModelViewer srcs={ASSEMBLY_PART_URLS} className="absolute inset-0" color="#95b4cc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
            {blocker ? `风险定位 · ${blocker.id} · ${blocker.part}` : "预检通过"} · 可拖拽旋转
          </span>
        </Viewport>
        <div className="rounded-xl border border-card-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-medium">最终检查报告</p>
            <div className="flex gap-2">
              {FILTERS.map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)}
                  className={cn("rounded-md border px-2.5 py-1 text-xs", filter === f ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{f}</button>
                ))}
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>编号</TableHead>
                <TableHead>零件 / 工序</TableHead>
                <TableHead>检查项</TableHead>
                <TableHead>原因 / 依据</TableHead>
                <TableHead>结论</TableHead>
                <TableHead>修复操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.id}</TableCell>
                  <TableCell>{r.part}</TableCell>
                  <TableCell>{r.check}</TableCell>
                  <TableCell className="text-muted-foreground">{r.reason}</TableCell>
                  <TableCell><Badge variant={TONE[r.verdict]}>{r.verdict}</Badge></TableCell>
                  <TableCell>
                    {r.fix === "—" ? <span className="text-muted-foreground">—</span> : (
                      <button type="button" className="text-primary hover:underline" onClick={() => navigate("/plan/analysis")}>{r.fix}</button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">当前筛选下无风险项</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-card-border bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground"><span className="text-destructive">{blocked} 项阻断</span>，暂不可发送</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/slice/preview")}>返回轨迹</Button>
            <Button disabled={blocked > 0} onClick={() => navigate("/slice/export")}>发送到设备</Button>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
