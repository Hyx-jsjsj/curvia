import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { asset } from "@/data/mock";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];
const ROUTE: Record<string, string> = {
  方案总览: "/plan", 假发拆分: "/plan/partition", 逐件制造: "/plan/tasks",
  基底与定位: "/plan/base", 连接与装配: "/plan/connect", 工装设计: "/plan/tooling", 风险中心: "/plan/analysis",
};

const BASE_TYPES = ["分片工装", "已有发片", "自定义工装", "标准平面"];

export default function BasePage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("基底与定位");
  const [base, setBase] = useState("分片工装");
  const [staleOpen, setStaleOpen] = useState(true);

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="基底曲面绑定">
            <p className="mb-2 text-xs font-medium text-muted-foreground">当前零件与工序</p>
            <div className="divide-y text-sm">
              <InfoRow label="零件" value="H01A 左后侧 · 顶段" />
              <InfoRow label="工序" value="曲面实体切片" />
            </div>

            <p className="mt-4 mb-2 text-xs font-medium text-muted-foreground">承载方式</p>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="text-sm">基底类型</span>
                <Select defaultValue="jig">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jig">分片曲面工装</SelectItem>
                    <SelectItem value="piece">已有假发片</SelectItem>
                    <SelectItem value="custom">自定义曲面工装</SelectItem>
                    <SelectItem value="plate">标准平面平台</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">实体基底</span>
                <Select defaultValue="j01">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="j01">J-01 曲面工装</SelectItem>
                    <SelectItem value="b01">B-01 标准平台</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-wrap gap-2">
                {BASE_TYPES.map((b) => (
                  <button key={b} type="button" onClick={() => setBase(b)}
                    className={cn("rounded-md border px-2.5 py-1.5 text-xs", base === b ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{b}</button>
                ))}
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">辅助测试</span>
                <Select defaultValue="cyl">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cyl">圆柱 / 球面</SelectItem>
                    <SelectItem value="none">无辅助测试</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 divide-y text-sm">
              <InfoRow label="实物来源" value="项目工装草案" />
              <InfoRow label="坐标与方向" value="J-01 / Z+" />
              <InfoRow label="是否进入成品" value="脱模后移除" />
            </div>
            <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-xs">
              <p className="font-medium text-foreground">数字头模仅作参考</p>
              <p className="mt-1 text-muted-foreground">不能直接绑定为已存在实体；实体基底用灰色半透明标注。</p>
            </div>
          </WorkspacePanel>

          <WorkspacePanel title="曲面匹配与定位">
            <p className="text-sm font-medium">当前绑定</p>
            <div className="mt-2 divide-y text-sm">
              <InfoRow label="零件与工序" value="H01A / 曲面工序" />
              <InfoRow label="实体承载" value="J-01 曲面工装" />
              <InfoRow label="数字对齐" value="候选 ALIGN-v02" />
            </div>

            <p className="mt-4 text-sm font-medium">对齐工具</p>
            <div className="mt-2 flex gap-2">
              {["自动候选", "手动变换"].map((t, i) => (
                <button key={t} type="button"
                  className={cn("rounded-md border px-3 py-1.5 text-sm", i === 0 ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="space-y-1"><span className="text-xs text-muted-foreground">移动 X</span>
                <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="0.00 mm" />
              </label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">移动 Y</span>
                <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="0.00 mm" />
              </label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">旋转 Z</span>
                <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="0.0°" />
              </label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">目标间距</span>
                <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="待测定" />
              </label>
            </div>
            <div className="mt-3 space-y-1.5">
              <span className="text-xs text-muted-foreground">接触区域</span>
              <Select defaultValue="r01">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="r01">顶部区域 R-01</SelectItem>
                  <SelectItem value="r02">侧部区域 R-02</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => toast.info("原型演示：分析曲率 / 法向")}>
              分析曲率 / 法向
            </button>

            <div className="mt-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs">
              <p className="font-medium text-warning">实物校准仍待完成</p>
              <p className="mt-1 text-muted-foreground">数字对齐只更新模型变换。换夹后需校准实际设备坐标。</p>
            </div>
            <div className="mt-3 flex justify-end">
              <Button size="sm" onClick={() => setStaleOpen(true)}>确认数字对齐</Button>
            </div>
          </WorkspacePanel>
        </div>
      }
    >
      <Viewport image={asset("head-bald.png")} label="基底定位视窗" className="h-full">
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">基底曲面绑定</span>
      </Viewport>

      <Dialog open={staleOpen} onOpenChange={setStaleOpen}>
        <DialogContent>
          <DialogTitle>基底装夹已改变</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="当前实体" value="J-01 · 装夹 v03" strong />
            <InfoRow label="历史坐标校准" value="CAL-v02 · 已过期" />
            <InfoRow label="影响范围" value="H01A 曲面工序与最终预检" />
          </div>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">需要重新校准</p>
            <p className="mt-1 text-muted-foreground">已保存数字变换。请核对新装夹并重新标定设备坐标。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStaleOpen(false)}>取消</Button>
            <Button onClick={() => { setStaleOpen(false); navigate("/devices"); }}>打开设备校准</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
