import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, ErrorAlert } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ModelViewer from "@/components/three/ModelViewer";
import { partMeshUrl } from "@/three/assembly";
import { useApp } from "@/context/useApp";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

const CONFLICTS = [
  { op: "H01A 曲面沉积", dep: "J-01 工装制作", conflict: "工装排在沉积任务之后" },
  { op: "H01B 换夹", dep: "先完成实际坐标校准", conflict: "缺少校准确认节点" },
];

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];
const ROUTE: Record<string, string> = {
  方案总览: "/plan", 假发拆分: "/plan/partition", 逐件制造: "/plan/tasks",
  基底与定位: "/plan/base", 连接与装配: "/plan/connect", 工装设计: "/plan/tooling", 风险中心: "/plan/analysis",
};

type RowTone = "warning" | "secondary" | "success" | "default" | "outline";
const toneOf = (status: string): RowTone => {
  if (status === "已完成") return "success";
  if (status === "就绪") return "warning";
  if (status === "制造中") return "default";
  if (status === "预检受阻" || status === "结果过期") return "outline";
  return "secondary";
};

export default function TasksPage() {
  const navigate = useNavigate();
  const { tasks } = useApp();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("逐件制造");
  const [sel, setSel] = useState("H01A");
  const [conflictOpen, setConflictOpen] = useState(false);

  const rows = tasks.map((t) => ({
    id: t.id,
    part: t.part,
    craft: t.method.includes("平面") ? "平面切片" : "曲面实体切片",
    base: t.base,
    config: "服务方配置",
    status: t.status,
    tone: toneOf(t.status),
  }));
  const task = rows.find((t) => t.id === sel) ?? rows[0];

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      treeActive={task.part}
      rightPanel={
        <WorkspacePanel title={`任务属性 · ${task.id}`}>
          <p className="mb-2 text-xs font-medium text-muted-foreground">共享工序数据</p>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-sm">任务</span>
              <Select defaultValue={task.id}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{rows.map((t) => <SelectItem key={t.id} value={t.id}>{t.id} / {t.part}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">工艺</span>
              <Select defaultValue={task.craft}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="曲面实体切片">曲面实体切片</SelectItem>
                  <SelectItem value="平面切片">平面切片</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">承载实体</span>
              <Select defaultValue={task.base}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="j01">J-01 曲面工装</SelectItem>
                  <SelectItem value="j02">J-02 曲面工装</SelectItem>
                  <SelectItem value="b01">B-01 标准平台</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">设备配置</span>
                <input defaultValue="CFG-v04" className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">材料</span>
                <input defaultValue="TPU 90A" className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">方向</span>
                <input defaultValue="Z+" className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">校准</span>
                <input defaultValue="未校准" className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
              </label>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">前置工序</span>
              <Select defaultValue="j01">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="j01">J-01 工装实物确认</SelectItem>
                  <SelectItem value="none">无前置工序</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">参数与顺序</span>
              <Select defaultValue="par">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="par">PAR-v02 · 1 / 4</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs">
              <p className="font-medium text-warning">换夹节点待确认</p>
              <p className="mt-1 text-muted-foreground">H01B 变更前，检查依赖与校准。</p>
            </div>
          </div>
        </WorkspacePanel>
      }
    >
      <div className="flex h-full flex-col gap-4">
        <Viewport label="任务视窗" className="flex-1">
          <ModelViewer src={partMeshUrl(sel)} rotateX className="absolute inset-0" color="#95b4cc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">任务属性 · {task.id} · 可拖拽旋转</span>
        </Viewport>
        <div className="rounded-xl border border-card-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-medium">逐件制造任务表</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">批量设定</Button>
              <Button variant="outline" size="sm">调整顺序</Button>
              <Button variant="outline" size="sm">添加工序</Button>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>工序</TableHead>
                <TableHead>零件</TableHead>
                <TableHead>工艺</TableHead>
                <TableHead>实体基底</TableHead>
                <TableHead>目标配置</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((t) => (
                <TableRow key={t.id} onClick={() => setSel(t.id)} className="cursor-pointer">
                  <TableCell className="font-medium">{t.id}</TableCell>
                  <TableCell>{t.part}</TableCell>
                  <TableCell className="text-muted-foreground">{t.craft}</TableCell>
                  <TableCell className="text-muted-foreground">{t.base}</TableCell>
                  <TableCell className="text-muted-foreground">{t.config}</TableCell>
                  <TableCell><Badge variant={t.tone}>{t.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex justify-end">
          <Button onClick={() => navigate("/slice/params")}>保存并应用</Button>
        </div>
      </div>

      <Dialog open={conflictOpen} onOpenChange={setConflictOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>无法应用当前顺序</DialogTitle>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>工序</TableHead>
                <TableHead>当前前置条件</TableHead>
                <TableHead>冲突</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CONFLICTS.map((c) => (
                <TableRow key={c.op}>
                  <TableCell className="font-medium">{c.op}</TableCell>
                  <TableCell className="text-muted-foreground">{c.dep}</TableCell>
                  <TableCell className="text-muted-foreground">{c.conflict}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ErrorAlert title="原工序顺序已保留" desc="先完成工装制造，将换夹和重新校准放在 H01B 之前。" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setConflictOpen(false)}>还原排序</Button>
            <Button onClick={() => setConflictOpen(false)}>定位冲突工序</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
