import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow, ErrorAlert } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { asset } from "@/data/mock";
import { cn } from "@/lib/utils";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];
const ROUTE: Record<string, string> = {
  方案总览: "/plan", 假发拆分: "/plan/partition", 逐件制造: "/plan/tasks",
  基底与定位: "/plan/base", 连接与装配: "/plan/connect", 工装设计: "/plan/tooling", 风险中心: "/plan/analysis",
};

const PARTS = ["4 片", "5 片", "自定义"];

export default function ToolingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("工装设计");
  const [split, setSplit] = useState("4 片");
  const [failOpen, setFailOpen] = useState(true);

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="分片曲面工装">
            <p className="text-sm font-medium">工装分区</p>
            <div className="mt-2 flex gap-2">
              {PARTS.map((p) => (
                <button key={p} type="button" onClick={() => setSplit(p)}
                  className={cn("rounded-md border px-3 py-1.5 text-sm", split === p ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{p}</button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <span className="text-sm">参考曲面</span>
                <Select defaultValue="h02">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h02">H-02 v02 头皮范围</SelectItem>
                    <SelectItem value="custom">自定义曲面</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">底座高度</span>
                  <input defaultValue="待设定" className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">工装厚度</span>
                  <input defaultValue="待实验" className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
                </label>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">夹持区</span>
                <Select defaultValue="j01">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="j01">J-01 边缘区域</SelectItem>
                    <SelectItem value="j02">J-02 边缘区域</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">脱模方向</span>
                <Select defaultValue="zplus">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="zplus">候选 · Z+</SelectItem>
                    <SelectItem value="zminus">候选 · Z−</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">新增分区</Button>
                <Button variant="outline" size="sm">合并分区</Button>
              </div>
            </div>

            <p className="mt-4 mb-2 text-xs font-medium text-muted-foreground">工装与成品映射</p>
            <div className="divide-y text-sm">
              <InfoRow label="当前工装候选" value="1 套 · 尚未制作" />
              <InfoRow label="当前成品方案" value="30 片 · 独立编号" />
              <InfoRow label="使用范围" value="本方案选择 J-01 曲面工装" />
            </div>

            <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-xs">
              <p className="font-medium text-foreground">候选材料待验证</p>
              <p className="mt-1 text-muted-foreground">需复核附着、耐热、脱模及重复定位。</p>
            </div>
          </WorkspacePanel>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate("/plan/analysis")}>导出工装清单</Button>
            <Button onClick={() => navigate("/plan/analysis")}>保存工装</Button>
          </div>
        </div>
      }
    >
      <Viewport image={asset("head-bald.png")} label="工装视窗" className="h-full">
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">分片曲面工装 · {split}</span>
      </Viewport>

      <Dialog open={failOpen} onOpenChange={setFailOpen}>
        <DialogContent>
          <DialogTitle>自定义分区生成失败</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="工装设计" value="JIG-v02" strong />
            <InfoRow label="受影响范围" value="J-03 / J-04 接缝" />
            <InfoRow label="实物状态" value="尚未制作" />
          </div>
          <ErrorAlert title="分割线未闭合" desc="检查 J-03 边界，或恢复上一版分区后重试。" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFailOpen(false)}>恢复上一版</Button>
            <Button onClick={() => setFailOpen(false)}>定位接缝</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
