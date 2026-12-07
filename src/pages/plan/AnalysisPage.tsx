import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { type RiskVerdict } from "@/data/mock";
import ModelViewer from "@/components/three/ModelViewer";
import { ASSEMBLY_PART_URLS } from "@/three/assembly";
import { useApp } from "@/context/useApp";
import { cn } from "@/lib/utils";

const TABS = ["方案总览", "假发拆分", "逐件制造", "基底与定位", "连接与装配", "工装设计", "风险中心"];
const ROUTE: Record<string, string> = {
  方案总览: "/plan", 假发拆分: "/plan/partition", 逐件制造: "/plan/tasks",
  基底与定位: "/plan/base", 连接与装配: "/plan/connect", 工装设计: "/plan/tooling", 风险中心: "/plan/analysis",
};

const VERDICT_TONE: Record<RiskVerdict, "default" | "secondary" | "outline" | "destructive"> = {
  "未验证·阻断": "destructive",
  "需调整": "secondary",
  "当前规则通过": "default",
  "不适用": "outline",
  "已过期": "secondary",
  "未计算": "secondary",
};

export default function AnalysisPage() {
  const navigate = useNavigate();
  const { risks } = useApp();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("风险中心");
  const [sel, setSel] = useState(risks[0]?.id ?? "");
  const [staleOpen, setStaleOpen] = useState(true);
  const risk = risks.find((r) => r.id === sel) ?? risks[0];

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <div className="space-y-5">
          <WorkspacePanel title="分片结果复核">
            <div className="divide-y text-sm">
              <InfoRow label="成品零件" value="30 片" />
              <InfoRow label="实际承载工装" value="J-01 曲面工装" />
              <InfoRow label="成品来源" value="v03 / SPL-v02" />
            </div>
            <p className="mt-3 mb-2 text-xs font-medium text-muted-foreground">检查项</p>
            <div className="divide-y text-sm">
              <div className="flex items-center justify-between py-2"><span>网格完整</span><Badge variant="success">当前规则通过</Badge></div>
              <div className="flex items-center justify-between py-2"><span>H01A 局部遮挡</span><Badge variant="secondary">未验证</Badge></div>
              <div className="flex items-center justify-between py-2"><span>工装实体来源</span><Badge variant="warning">待确认</Badge></div>
              <InfoRow label="连接关系" value="分片搭接边" />
            </div>
            <p className="mt-2 text-xs font-medium text-primary">定位共享风险 R-03</p>
            <div className="mt-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
              <p className="font-medium">工装不是成品零件</p>
              <p className="mt-1 text-muted-foreground">成品和工装独立编号，逐件任务记录两者的映射。</p>
            </div>
          </WorkspacePanel>
          <WorkspacePanel title="可制造性分析">
            <div className="divide-y text-sm">
              <InfoRow label="设备" value="Bambu Lab P2S（离线配置）" />
              <InfoRow label="喷头几何" value="待标定" />
              <InfoRow label="制造顺序" value="H01A → H01B → H08A" />
              <InfoRow label="规则版本" value="规则 v0.3（未验证）" />
            </div>
          </WorkspacePanel>
          <WorkspacePanel title="问题与定位">
            <div className="space-y-2">
              {risks.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSel(r.id)}
                  className={cn("w-full rounded-lg border p-3 text-left", sel === r.id ? "border-primary/50 bg-accent/20" : "border-border")}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{r.check}</span>
                    <Badge variant={VERDICT_TONE[r.verdict]}>{r.verdict}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{r.part}</p>
                </button>
              ))}
            </div>
          </WorkspacePanel>
        </div>
      }
    >
      <div className="flex h-full flex-col gap-4">
        <Viewport label="分析视窗" className="flex-1">
          <ModelViewer srcs={ASSEMBLY_PART_URLS} className="absolute inset-0" color="#95b4cc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">{risk.part} · 可拖拽旋转</span>
        </Viewport>
        <div className="rounded-xl border border-card-border bg-card p-4">
          <p className="font-medium">{risk.check}</p>
          <p className="mt-1 text-sm text-muted-foreground">{risk.reason}</p>
          <p className="mt-2 text-xs text-muted-foreground">修复操作：{risk.fix}</p>
        </div>
      </div>

      <Dialog open={staleOpen} onOpenChange={setStaleOpen}>
        <DialogContent>
          <DialogTitle>制造分析需要重算</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="变更" value="H01B 装夹方向与制造顺序" strong />
            <InfoRow label="过期输入" value="CFG-P2S v04 / GEO-v02" />
            <InfoRow label="保留结果" value="T01 试片平面工序" />
          </div>
          <div className="rounded-lg border border-primary/20 bg-accent/30 p-3 text-sm">
            <p className="font-medium">仅重算受影响工序</p>
            <p className="mt-1 text-muted-foreground">已有旧结果可查看依据，但不可用于当前预检。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStaleOpen(false)}>取消</Button>
            <Button onClick={() => setStaleOpen(false)}>重算 H01B</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
