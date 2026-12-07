import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { asset } from "@/data/mock";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];
const ROUTE: Record<string, string> = {
  方案总览: "/plan", 假发拆分: "/plan/partition", 逐件制造: "/plan/tasks",
  基底与定位: "/plan/base", 连接与装配: "/plan/connect", 工装设计: "/plan/tooling", 风险中心: "/plan/analysis",
};

const PARTS = ["24 片", "27 片", "30 片", "自定义"];
const CUSTOM_PART = "自定义";

const DIFF = [
  { obj: "H08 遮眼刘海外侧", current: "保留手动曲线", candidate: "与 H09 内侧合并", impact: "新零件 ID 待确认" },
  { obj: "T01 试片", current: "单独立放试打", candidate: "需复核承载区域", impact: "分析与切片待重算" },
  { obj: "接缝", current: "横向接缝错开", candidate: "接口关联复核", impact: "装配指南需更新" },
];

export default function PartitionPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("假发拆分");
  const [count, setCount] = useState("30 片");
  const [tool, setTool] = useState("自动分片");
  const [compareOpen, setCompareOpen] = useState(false);

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      treeActive="M-01 贴头模块"
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title={tool}>
            {tool === "自动分片" ? (
              <>
                <p className="text-sm font-medium">候选与分割线</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PARTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setCount(p)}
                      className={cn("rounded-md border px-3 py-1.5 text-sm", count === p ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setCount(CUSTOM_PART)}
                    className={cn("rounded-md border px-3 py-1.5 text-sm", count === CUSTOM_PART ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
                  >
                    {CUSTOM_PART}
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-primary/50 bg-accent/20 p-3">
                    <div className="flex justify-between"><span className="font-medium">方案 P2S · 30 片</span><Badge>当前预览</Badge></div>
                    <p className="mt-1 text-xs text-muted-foreground">10 束 × 3 段，保留遮眼刘海与包脸轮廓；纵向边界沿头发方向，横向接缝错开。</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <span className="font-medium">备选 · 24 片</span>
                    <p className="mt-1 text-xs text-muted-foreground">合并相邻发束，需重新复核装配兼容性与接缝强度。</p>
                  </div>
                </div>
                <div className="mt-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
                  <p className="font-medium">存在手动分割线</p>
                  <p className="mt-1">采用前比较更改，也可保留现有分片或跳过。</p>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-medium">分片工具</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["平面切割", "曲线切割", "区域选择", "连接结构"].map((t) => (
                    <button key={t} type="button" className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground">{t}</button>
                  ))}
                </div>
                <div className="mt-4 space-y-1.5">
                  <span className="text-xs text-muted-foreground">当前工具</span>
                  <Select defaultValue="曲线切割">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="平面切割">平面切割</SelectItem>
                      <SelectItem value="曲线切割">曲线切割</SelectItem>
                      <SelectItem value="区域选择">区域选择</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="space-y-1"><span className="text-xs text-muted-foreground">控制点</span>
                    <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="8 个" />
                  </label>
                  <label className="space-y-1"><span className="text-xs text-muted-foreground">曲线方向</span>
                    <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="沿发束走向" />
                  </label>
                </div>
                <div className="mt-3 flex gap-2">
                  {["点选", "框选", "笔刷", "撤销"].map((b) => (
                    <Button key={b} variant="outline" size="sm" onClick={() => toast.info(`${b}：原型演示`)}>{b}</Button>
                  ))}
                </div>
                <div className="mt-4 divide-y text-sm">
                  <div className="flex justify-between py-2"><span className="text-muted-foreground">父件</span><span>M-01 · 原始模型</span></div>
                  <div className="flex justify-between py-2"><span className="text-muted-foreground">新零件</span><span>M-05 独立刘海</span></div>
                  <div className="flex justify-between py-2"><span className="text-muted-foreground">继承</span><span>单位、来源、材料候选</span></div>
                  <div className="flex justify-between py-2"><span className="text-muted-foreground">绑定和校准</span><Badge variant="warning">待复核</Badge></div>
                </div>
                <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs">
                  <p className="font-medium">未提交修改</p>
                  <p className="mt-1 text-muted-foreground">任务草案在保存后按受影响零件更新。</p>
                </div>
              </>
            )}
          </WorkspacePanel>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => navigate("/plan")}>跳过分片</Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setTool(tool === "自动分片" ? "手动分片" : "自动分片")}>{tool === "自动分片" ? "手动分片" : "自动分片"}</Button>
              {tool === "手动分片" ? (
                <Button onClick={() => toast.success("分割线已应用，生成新版本")}>应用分割线</Button>
              ) : (
                <Button onClick={() => setCompareOpen(true)}>预览差异并采用</Button>
              )}
            </div>
          </div>
        </div>
      }
    >
      <Viewport image={asset("partition-blue.png")} label="分片视窗" className="h-full">
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">{tool}</span>
      </Viewport>

      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>比较自动方案与手动修改</DialogTitle>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>对象</TableHead>
                <TableHead>当前方式</TableHead>
                <TableHead>候选方式</TableHead>
                <TableHead>影响</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DIFF.map((d) => (
                <TableRow key={d.obj}>
                  <TableCell className="font-medium">{d.obj}</TableCell>
                  <TableCell className="text-muted-foreground">{d.current}</TableCell>
                  <TableCell>{d.candidate}</TableCell>
                  <TableCell className="text-muted-foreground">{d.impact}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">手动修改仍保留</p>
            <p className="mt-1 text-muted-foreground">确认前保留当前分割线。应用候选后创建新版本，并保留撤销路径。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompareOpen(false)}>保留手动方案</Button>
            <Button onClick={() => { setCompareOpen(false); navigate("/plan/tasks"); }}>采用候选并存新版本</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
