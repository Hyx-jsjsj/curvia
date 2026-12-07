import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, Viewport } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import ModelViewer from "@/components/three/ModelViewer";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const LOCKS = ["锁定刘海轮廓", "锁定发型外轮廓", "锁定发束"];

const CONFLICTS = [
  { area: "前额内表面", conflict: "与刘海轮廓锁定重叠", fix: "保留锁定，调整适配区域" },
  { area: "右侧发束", conflict: "头型标志点不足", fix: "补充标志点后再试" },
];

export default function FitAdaptPage() {
  const navigate = useNavigate();
  const [lock, setLock] = useState("锁定刘海轮廓");
  const [agreed, setAgreed] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="AI 头型适配"
        subtitle="保留角色外观，重点调整与佩戴相关的内表面。"
        actions={<Button variant="outline" onClick={() => navigate("/community")}>返回选模</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Panel title="原作 · 只读" className="flex-1">
              <p className="text-sm text-muted-foreground">WIG-012 v1.2 · 青禾造型工作室</p>
            </Panel>
            <span className="rounded-md bg-accent px-2 py-1 text-xs text-accent-foreground">项目副本 · FIT-v02</span>
          </div>
          <Viewport label="叠加视窗" className="h-[460px]">
            <ModelViewer src="/three/wig-rem.bin" className="absolute inset-0" color="#99b3dc" />
            <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">造型与数字参考头模叠加 · 可拖拽旋转</span>
            <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
              <input type="checkbox" defaultChecked /> 数字头模（参考）
              <input type="checkbox" /> 待适配造型
            </span>
          </Viewport>
        </div>

        <Panel title="个人头型与约束">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-sm">档案</span>
              <Select defaultValue="xiaohe">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="xiaohe">小禾 · H-02 v02 · 尺寸推定</SelectItem>
                  <SelectItem value="lin">林可 · H-01 v03 · 扫描头模</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-sm">单位</span>
                <Select defaultValue="mm"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="mm">mm</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">左右朝向</span>
                <Select defaultValue="ok"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ok">已确认</SelectItem><SelectItem value="check">待核对</SelectItem></SelectContent></Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">适配区域</span>
              <Select defaultValue="inner"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="inner">内表面与发际线</SelectItem><SelectItem value="all">整体轮廓</SelectItem></SelectContent></Select>
            </div>
            <div className="flex flex-wrap gap-2">
              {LOCKS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLock(l)}
                  className={cn("rounded-md border px-3 py-1.5 text-sm", lock === l ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">约束强度</span>
              <Select defaultValue="keep"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="keep">优先保留外观</SelectItem><SelectItem value="fit">优先贴合头型</SelectItem></SelectContent></Select>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              同意当前项目使用该个人档案。
            </label>
            <Button disabled={!agreed} onClick={() => setConflictOpen(true)}>开始适配</Button>
          </div>
          <div className="mt-4 rounded-lg border border-border bg-secondary p-3 text-xs">
            <p className="font-medium text-foreground">尺寸推定头模</p>
            <p className="mt-1 text-muted-foreground">缺少真实扫描时，个体贴合结果需要单独复核。</p>
          </div>
        </Panel>
      </div>

      <Dialog open={conflictOpen} onOpenChange={setConflictOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>外观锁定与贴合发生冲突</DialogTitle>
          <div className="grid grid-cols-[1fr_1fr_1.2fr] gap-3 border-b border-border px-1 py-2 text-xs font-medium text-muted-foreground">
            <span>区域</span><span>冲突</span><span>可选调整</span>
          </div>
          <div className="divide-y">
            {CONFLICTS.map((c) => (
              <div key={c.area} className="grid grid-cols-[1fr_1fr_1.2fr] gap-3 px-1 py-3 text-sm">
                <span className="font-medium">{c.area}</span>
                <span className="text-muted-foreground">{c.conflict}</span>
                <span className="text-muted-foreground">{c.fix}</span>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">原作与历史版本已保留</p>
            <p className="mt-1 text-muted-foreground">修改约束或输入后会生成新的适配候选。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConflictOpen(false)}>局部编辑</Button>
            <Button onClick={() => { setConflictOpen(false); navigate("/fit/compare"); }}>修改约束后重试</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
