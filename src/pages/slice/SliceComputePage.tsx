import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow, ErrorAlert } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import ModelViewer from "@/components/three/ModelViewer";
import { BASE_MESH_URL } from "@/three/assembly";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

type RowStatus = "已完成" | "计算中" | "等待中" | "路径不可达";

const COMPUTING: { id: string; mode: string; base: string; cfg: string; status: RowStatus }[] = [
  { id: "H01A", mode: "多层曲面实体切片", base: "J-01", cfg: "CFG-P2S v04", status: "已完成" },
  { id: "H01B", mode: "多层曲面实体切片", base: "J-01", cfg: "CFG-P2S v04", status: "计算中" },
  { id: "H08A", mode: "多层曲面实体切片", base: "J-01", cfg: "CFG-P2S v04", status: "等待中" },
  { id: "T01", mode: "平面切片", base: "B-01", cfg: "CFG-P2S v04", status: "等待中" },
];

const PARTIAL: typeof COMPUTING = [
  { id: "H01A", mode: "多层曲面实体切片", base: "J-01", cfg: "CFG-P2S v04", status: "已完成" },
  { id: "H01B", mode: "多层曲面实体切片", base: "J-01", cfg: "CFG-P2S v04", status: "路径不可达" },
  { id: "H08A", mode: "多层曲面实体切片", base: "J-01", cfg: "CFG-P2S v04", status: "已完成" },
  { id: "T01", mode: "平面切片", base: "B-01", cfg: "CFG-P2S v04", status: "已完成" },
];

function statusTone(s: RowStatus) {
  if (s === "已完成") return "success" as const;
  if (s === "路径不可达") return "destructive" as const;
  if (s === "计算中") return "default" as const;
  return "secondary" as const;
}

export default function SliceComputePage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("计算切片");
  const [phase, setPhase] = useState<"computing" | "partial">("computing");
  const [resultOpen, setResultOpen] = useState(true);
  const [progress, setProgress] = useState(18);

  const partial = phase === "partial";

  // 计算中态：进度随批次动态递增到 100；部分成功为固定异常结果态，不推进
  useEffect(() => {
    if (partial || progress >= 100) return;
    const timer = setInterval(() => {
      setProgress((p) => Math.min(100, p + 2.5 + Math.random() * 5));
    }, 600);
    return () => clearInterval(timer);
  }, [partial, progress]);

  // 计算中态按进度派生每行状态；部分成功态沿用固定 PARTIAL
  const activeIdx = progress >= 100 ? COMPUTING.length : Math.floor(progress / (100 / COMPUTING.length));
  const rows: typeof COMPUTING = partial
    ? PARTIAL
    : COMPUTING.map((b, i) => ({
        ...b,
        status: (i < activeIdx ? "已完成" : i === activeIdx ? "计算中" : "等待中") as RowStatus,
      }));

  const shownProgress = partial ? 74 : Math.floor(progress);
  const failed = rows.find((b) => b.status === "路径不可达");

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <WorkspacePanel title="计算切片">
          <p className="font-medium">批次输入</p>
          <div className="mt-2 divide-y text-sm">
            <InfoRow label="批次" value="SL-v06" />
            <InfoRow label="目标设备" value="CFG-P2S v04" />
            <InfoRow label="任务数" value="30 片 + T01 试片" />
          </div>
          <p className="mt-3 font-medium">最近结果</p>
          <Badge variant={partial ? "warning" : "default"} className="mt-1">
            {partial ? "部分成功" : "计算中"}
          </Badge>
          <p className="mt-2 text-xs text-muted-foreground">逐件记录曲面或平面结果。</p>
          {!partial && (
            <button
              type="button"
              className="mt-3 text-xs text-muted-foreground hover:underline"
              onClick={() => setPhase("partial")}
            >
              预览：部分成功态
            </button>
          )}
        </WorkspacePanel>
      }
    >
      <Viewport label="计算视窗" className="h-full">
        <ModelViewer src={BASE_MESH_URL} className="absolute inset-0" color="#95b4cc" />
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">计算切片 · SL-v06 · 可拖拽旋转</span>
      </Viewport>

      <Dialog open={resultOpen} onOpenChange={setResultOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>计算切片 · SL-v06</DialogTitle>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-semibold">{partial ? "部分成功" : `${shownProgress}%`}</h3>
            {partial ? (
              <Badge variant="warning">1 项需调整</Badge>
            ) : (
              <span className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground">{shownProgress >= 100 ? "计算完成" : "计算中"}</span>
            )}
          </div>
          <Progress value={shownProgress} className="mt-3" />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>工序</TableHead>
                <TableHead>计算模式</TableHead>
                <TableHead>实体基底</TableHead>
                <TableHead>配置</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.id}</TableCell>
                  <TableCell className="text-muted-foreground">{b.mode}</TableCell>
                  <TableCell className="text-muted-foreground">{b.base}</TableCell>
                  <TableCell className="text-muted-foreground">{b.cfg}</TableCell>
                  <TableCell><Badge variant={statusTone(b.status)}>{b.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {partial && failed ? (
            <ErrorAlert
              title={`${failed.id} 局部路径不可达`}
              desc="定位 R-02，复核装夹方向、遮挡或发束拆分。已完成的工序仍可预览。"
            />
          ) : (
            <p className="text-xs text-muted-foreground">可取消计算并保留草稿。</p>
          )}

          <DialogFooter>
            {partial ? (
              <>
                <Button variant="outline" onClick={() => { setPhase("computing"); setProgress(18); }}>查看计算日志</Button>
                <Button variant="outline" onClick={() => navigate("/slice/preview")}>预览已完成路径</Button>
                <Button onClick={() => navigate("/plan/base")}>定位并重算 {failed?.id}</Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setResultOpen(false)}>查看日志</Button>
                <Button variant="outline" className="text-destructive" onClick={() => setResultOpen(false)}>取消并保留草稿</Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
