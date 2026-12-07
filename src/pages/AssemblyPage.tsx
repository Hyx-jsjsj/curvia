import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, Viewport, InfoRow } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/useApp";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";

const STEPS = [
  { n: 1, title: "清点零件", desc: "对照 H01–H10 编号共 30 片", state: "done" },
  { n: 2, title: "脱模与确认", desc: "移除 J-01 曲面工装", state: "done" },
  { n: 3, title: "拼合刘海分片", desc: "高亮 H08 / H09 与接缝", state: "current" },
  { n: 4, title: "检查与归档", desc: "确认佩戴和连接", state: "todo" },
];

const FALLBACK_BASE = "/three/original.stl";
// 已清点：H01–H07；H08/H09 刘海为当前待安装；H10 为后续待装。
const checked = (code: string) => /^H0[1-7]/.test(code);

export default function AssemblyPage() {
  const navigate = useNavigate();
  const { modelAssets } = useApp();
  const parts = modelAssets.filter((a) => a.kind === "part");
  const [, setStep] = useState(3);
  const [missingOpen, setMissingOpen] = useState(false);
  const [part, setPart] = useState("H08A");
  const [reason, setReason] = useState("运输后发现损坏");
  const [selectedId, setSelectedId] = useState<string>("H08A");

  const selected = parts.find((p) => p.code === selectedId) ?? parts[0];
  const selectedMesh = selected?.meshUrl || FALLBACK_BASE;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="装配指南"
        subtitle="按编号清点零件，在三维视窗中切换分片，完成每一步后手动确认。"
        actions={<Button variant="outline" onClick={() => navigate("/orders/progress")}>返回订单</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr_320px]">
        <div className="space-y-6">
          <Panel title="装配步骤">
            <ol className="space-y-4">
              {STEPS.map((s) => (
                <li key={s.n} className="flex items-start gap-3">
                  {s.state === "done" ? <CheckCircle2 className="mt-0.5 size-5 text-success" />
                    : s.state === "current" ? <Circle className="mt-0.5 size-5 fill-primary text-primary-foreground" />
                    : <Circle className="mt-0.5 size-5 text-muted-foreground/40" />}
                  <div>
                    <p className={cn("text-sm font-medium", s.state === "todo" && "text-muted-foreground")}>{s.title}</p>
                    <p className="text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel title="视图与指南">
            <div className="flex gap-2">
              <button className="rounded-md border border-primary bg-accent px-3 py-1.5 text-sm">爆炸图</button>
              <button className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground">完整视图</button>
            </div>
            <label className="mt-3 block space-y-1">
              <span className="text-xs text-muted-foreground">分解距离</span>
              <input type="range" defaultValue={60} className="w-full" />
            </label>
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => toast.info("指南导出（示例）")}>导出指南</button>
          </Panel>
        </div>

        <Viewport label="分片三维预览" className="h-[480px]">
          <ModelViewer src={selectedMesh} className="absolute inset-0" color="#95b4cc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
            {selected ? `${selected.code} · ${selected.name}` : "爆炸预览"} · ASM-v02 · 分片接缝定位
          </span>
        </Viewport>

        <Panel title={`当前步骤 · ${selected?.code ?? "H08"} 刘海分片`}>
          <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
            {parts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.code)}
                className={cn(
                  "flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left text-sm",
                  selectedId === p.code ? "border-primary bg-accent" : "border-border",
                )}
              >
                <span>
                  <span className="font-medium">{p.code}</span>
                  <span className="ml-1 text-muted-foreground">{p.name}</span>
                </span>
                <Badge variant={checked(p.code) ? "default" : "secondary"}>
                  {checked(p.code) ? "已清点" : "待安装"}
                </Badge>
              </button>
            ))}
            {parts.length === 0 && (
              <p className="text-xs text-muted-foreground">分片清单以云端数据为准，当前未加载到网格资产。</p>
            )}
          </div>
          <div className="mt-3 divide-y text-sm">
            <InfoRow label="包围尺寸" value={selected?.sizeMm ?? "—"} />
            <InfoRow label="体积" value={selected ? `${selected.volumeCm3} cm³` : "—"} />
            <InfoRow label="安装方向" value="侧面插装 · 待复核" />
            <InfoRow label="连接方法" value="参考项目确认结果" />
            <InfoRow label="工装去向" value="脱模后移除" />
          </div>
          <div className="mt-3 rounded-lg border border-border bg-secondary p-3 text-xs">
            <p className="font-medium text-foreground">连接工艺待复核</p>
            <p className="mt-1 text-muted-foreground">请按当前项目的已确认工艺选择固定方式。</p>
          </div>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" className="text-destructive" onClick={() => setMissingOpen(true)}>报告缺件</Button>
            <Button onClick={() => { setStep(4); toast.success("本步已完成确认"); }}>确认本步完成</Button>
          </div>
        </Panel>
      </div>

      <Dialog open={missingOpen} onOpenChange={setMissingOpen}>
        <DialogContent>
          <DialogTitle>登记缺失或损坏零件</DialogTitle>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-sm">成品零件</span>
              <Select value={part} onValueChange={setPart}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="H08A">H08A 遮眼刘海外侧 · 顶段</SelectItem>
                  <SelectItem value="H09A">H09A 遮眼刘海内侧 · 顶段</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">原因</span>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="damage">运输后发现损坏</SelectItem>
                  <SelectItem value="missing">装配时缺失</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="divide-y text-sm">
              <InfoRow label="受影响步骤" value="第 3 步 / H08 刘海分片" />
              <InfoRow label="其余已确认步骤" value="保留" />
            </div>
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
              <p className="font-medium text-warning">本步待零件补齐</p>
              <p className="mt-1 text-muted-foreground">补打完成后返回此处继续装配。</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMissingOpen(false)}>取消</Button>
            <Button onClick={() => { setMissingOpen(false); navigate("/assemble/repair"); }}>创建补打请求</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
