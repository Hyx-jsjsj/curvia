import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow, Viewport } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ModelViewer from "@/components/three/ModelViewer";
import { partMeshUrl } from "@/three/assembly";
import { cn } from "@/lib/utils";

const PARTS = ["H08A 遮眼刘海外侧 · 顶段", "H09A 遮眼刘海内侧 · 顶段"];

export default function RepairPage() {
  const navigate = useNavigate();
  const [sel, setSel] = useState(PARTS[0]);
  const [conflictOpen, setConflictOpen] = useState(true);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="补打零件"
        subtitle="选择需要补打的零件。原项目及旧批次会保留。"
        actions={<Button variant="outline" onClick={() => navigate("/assemble")}>返回装配</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Viewport label="补打视窗" className="h-[520px]">
          <ModelViewer src={partMeshUrl(sel.slice(0, 4))} rotateX className="absolute inset-0" color="#95b4cc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">装配归档 · ARC-0108 · 可拖拽旋转</span>
        </Viewport>

        <div className="space-y-6">
          <Panel title="已选零件">
            <div className="flex gap-2">
              {PARTS.map((p) => (
                <button key={p} type="button" onClick={() => setSel(p)}
                  className={cn("rounded-md border px-2.5 py-1.5 text-xs", sel === p ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{p}</button>
              ))}
            </div>
            <div className="mt-3 divide-y text-sm">
              <InfoRow label="原工序" value="T01 试片平面切片" />
              <InfoRow label="接口版本" value="C-01 v02" />
              <InfoRow label="材料" value="TPU 90A · 原配置" />
              <InfoRow label="基底" value="B-01 标准平台" />
              <InfoRow label="校准" value="旧校准不可沿用" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">数量 *</span>
                <input type="number" defaultValue={1} className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
              </label>
              <div className="space-y-1.5">
                <span className="text-xs text-muted-foreground">原因</span>
                <Select defaultValue="damage">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="damage">零件损坏</SelectItem>
                    <SelectItem value="missing">装配时缺失</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs">
              <p className="font-medium text-warning">复用配置候选</p>
              <p className="mt-1 text-muted-foreground">换设备、材料、基底或装夹后，重新检查切片与校准。</p>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" onClick={() => navigate("/devices")}>云端补打</Button>
              <Button onClick={() => setConflictOpen(true)}>创建补打任务</Button>
            </div>
          </Panel>

          <Panel title="批次追溯">
            <div className="divide-y text-sm">
              <InfoRow label="关联项目" value="蓝色短发 · 遮眼刘海" />
              <InfoRow label="原批次" value="WD-0108" />
              <InfoRow label="新批次" value="创建后生成" />
            </div>
          </Panel>
        </div>
      </div>

      <Dialog open={conflictOpen} onOpenChange={setConflictOpen}>
        <DialogContent>
          <DialogTitle>补打配置需要复核</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="已选零件" value={sel} strong />
            <InfoRow label="原接口" value="C-01 v02" />
            <InfoRow label="当前接口" value="C-01 v03" />
            <InfoRow label="校准状态" value="旧校准已过期" />
          </div>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">暂不可直接制造</p>
            <p className="mt-1 text-muted-foreground">比较接口差异，复核配置、切片及当前实物校准。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConflictOpen(false)}>保存补打草稿</Button>
            <Button onClick={() => { setConflictOpen(false); navigate("/slice/params"); }}>比较接口并复核</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
