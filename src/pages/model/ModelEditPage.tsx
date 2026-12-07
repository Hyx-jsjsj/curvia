import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, Viewport, ViewControls, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import ModelViewer from "@/components/three/ModelViewer";
import { cn } from "@/lib/utils";
import { Undo2, Redo2 } from "lucide-react";
import { toast } from "sonner";

const TOOLS = ["导入", "移动", "旋转", "缩放", "自动摆放", "测量", "切割", "网格检查"];

export default function ModelEditPage() {
  const navigate = useNavigate();
  const [tool, setTool] = useState("移动");
  const [view, setView] = useState("适合窗口");
  const [pos, setPos] = useState({ x: 0, y: 0, z: 14 });
  const [dirty, setDirty] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);

  const markDirty = () => setDirty(true);

  const finish = () => {
    if (dirty) setLeaveOpen(true);
    else navigate("/plan");
  };

  const discardChanges = () => {
    setPos({ x: 0, y: 0, z: 14 });
    setDirty(false);
    setLeaveOpen(false);
    navigate("/plan");
  };

  const saveVersion = () => {
    setDirty(false);
    setLeaveOpen(false);
    toast.success("已保存新版本 v04");
    navigate("/plan");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-2">
        <div className="flex items-center gap-2 text-sm">
          <span>文件</span><span>编辑</span><span>视图</span><span>设备</span><span>帮助</span>
          <span className="ml-2 font-medium">蓝色短发 · 遮眼刘海</span>
          <span className="rounded bg-secondary px-1.5 text-xs">v03</span>
          {dirty && <span className="rounded bg-warning/15 px-1.5 text-xs text-warning">草稿</span>}
        </div>
        <div className="flex gap-2">
          <span className="text-xs text-muted-foreground">已保存</span>
          <Button size="sm" onClick={finish}>保存造型版本</Button>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-border bg-card px-6 py-2">
        {TOOLS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTool(t)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm",
              tool === t ? "border border-primary bg-accent text-accent-foreground" : "border border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        <Viewport label="编辑视窗" className="m-4 flex-1 rounded-lg">
          <ModelViewer src="/three/wig-rem.bin" className="absolute inset-0" color="#99b3dc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">三维模型编辑 · 选中 H01A · 可拖拽旋转 / 滚轮缩放</span>
          <div className="absolute bottom-3 left-3 flex items-center gap-4 rounded-md border border-border bg-card/90 px-3 py-1.5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" />目标模型</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-secondary" />打印平台</span>
          </div>
          <ViewControls active={view} onSelect={setView} />
        </Viewport>

        <aside className="w-72 shrink-0 space-y-4 overflow-y-auto border-l border-border bg-card p-4">
          <Panel title="移动对象">
            <p className="text-sm font-medium">变换工具</p>
            <div className="mt-2 flex gap-2">
              {["移动", "旋转", "缩放"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTool(t)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-sm",
                    tool === t ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="space-y-1"><span className="text-xs text-muted-foreground">X</span>
                <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" value={pos.x} onChange={(e) => { markDirty(); setPos((p) => ({ ...p, x: Number(e.target.value) || 0 })); }} />
              </label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">Y</span>
                <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" value={pos.y} onChange={(e) => { markDirty(); setPos((p) => ({ ...p, y: Number(e.target.value) || 0 })); }} />
              </label>
              <label className="space-y-1 col-span-2"><span className="text-xs text-muted-foreground">Z</span>
                <input className="w-1/2 rounded-md border border-input px-2 py-1.5 text-sm" value={pos.z} onChange={(e) => { markDirty(); setPos((p) => ({ ...p, z: Number(e.target.value) || 0 })); }} />
              </label>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => { setPos({ x: 0, y: 0, z: 0 }); toast.info("已重置变换"); }}>重置变换</Button>
              <Button variant="outline" size="sm" onClick={() => toast.info("已放置于平面")}>放置于平面</Button>
            </div>
          </Panel>

          <Panel title="尺寸与约束">
            <InfoRow label="实际尺寸" value="198 × 173 × 152 mm" />
            <InfoRow label="网格" value="等待检查" />
            <InfoRow label="刘海轮廓" value="已锁定" />
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => toast.info("原型演示：测量 / 标记调整区域")}>
              测量 / 标记调整区域
            </button>
          </Panel>

          <Panel title="编辑历史">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.info("已撤销")}><Undo2 className="size-4" /> 撤销</Button>
              <Button variant="outline" size="sm" onClick={() => toast.info("已重做")}><Redo2 className="size-4" /> 重做</Button>
            </div>
          </Panel>
        </aside>
      </div>

      <Dialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <DialogContent>
          <DialogTitle>离开前保存模型变换？</DialogTitle>
          <div className="divide-y text-sm">
            <div className="flex items-center justify-between py-2"><span className="text-muted-foreground">受影响对象</span><span className="font-medium">H01A 左后侧 · 顶段</span></div>
            <div className="flex items-center justify-between py-2"><span className="text-muted-foreground">当前模型</span><span className="font-medium">v03 · 含未保存变换</span></div>
          </div>
          <div className="rounded-lg border border-primary/20 bg-accent/30 p-3 text-sm">
            <p className="font-medium">保存会生成新版本</p>
            <p className="mt-1 text-muted-foreground">保留现有任务快照，相关依赖将在新版本中复核。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLeaveOpen(false)}>继续编辑</Button>
            <Button variant="outline" className="text-destructive" onClick={discardChanges}>放弃本次变换</Button>
            <Button onClick={saveVersion}>保存新版本</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
