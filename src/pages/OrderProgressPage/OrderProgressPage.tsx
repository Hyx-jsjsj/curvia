import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { Panel, PageHeader, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApp } from "@/context/useApp";
import { orderStatusMeta } from "@/data/mock";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STEPS = [
  { title: "已接单", desc: "12 月 2 日 14:28", status: "done" },
  { title: "已排队", desc: "12 月 2 日 15:10", status: "done" },
  { title: "打印中", desc: "最新回执 17:10", status: "current" },
  { title: "后处理", desc: "等待打印完成", status: "todo" },
  { title: "装配检查", desc: "已订购服务", status: "todo" },
  { title: "交付", desc: "预计 12 月 5 日", status: "todo" },
];

const PARTS = [
  { id: "H01A", name: "左后侧 · 顶段", craft: "曲面", status: "已打印", tone: "success" as const, receipt: "12 月 3 日 16:41" },
  { id: "H01B", name: "左后侧 · 中段", craft: "曲面", status: "打印中", tone: "default" as const, receipt: "12 月 3 日 17:10" },
  { id: "H08A", name: "遮眼刘海外侧 · 顶段", craft: "曲面", status: "等待制造", tone: "secondary" as const, receipt: "—" },
  { id: "T01", name: "弧形发束试片", craft: "平面", status: "等待制造", tone: "secondary" as const, receipt: "—" },
];

export default function OrderProgressPage() {
  const navigate = useNavigate();
  const { order } = useApp();
  const [missingOpen, setMissingOpen] = useState(false);
  const orderMeta = orderStatusMeta(order.status);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="云端打印订单"
        subtitle="查看服务方回执、逐件状态和预计交付。"
        actions={<Button variant="outline" onClick={() => navigate("/orders")}>全部订单</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title={`订单 ${order.id}`}>
            <div className="flex items-center gap-3">
              <Image src={order.image} alt={order.projectName} className="size-14 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium">{order.projectName}</p>
                <p className="text-xs text-muted-foreground">已支付 ¥240.00 · 12 月 2 日 14:28</p>
              </div>
              <Badge variant={orderMeta.tone}>{orderMeta.label}</Badge>
            </div>
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead>零件</TableHead>
                  <TableHead>工艺</TableHead>
                  <TableHead>制造状态</TableHead>
                  <TableHead>回执</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PARTS.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.id} {p.name}</TableCell>
                    <TableCell className="text-muted-foreground">{p.craft}</TableCell>
                    <TableCell><Badge variant={p.tone}>{p.status}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{p.receipt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>

          <Panel title="服务方消息">
            <p className="font-medium">已收到工艺确认回执</p>
            <p className="mt-1 text-sm text-muted-foreground">服务方正在制造第二件模块。预计时间以最新实物回执为准。</p>
          </Panel>
        </div>

        <Panel title="制造进度">
          <ol className="space-y-5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-3">
                <span className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs",
                  s.status === "done" && "bg-success/10 text-success",
                  s.status === "current" && "bg-primary text-primary-foreground",
                  s.status === "todo" && "bg-secondary text-muted-foreground",
                )}>
                  {s.status === "done" ? "✓" : i + 1}
                </span>
                <div>
                  <p className={cn("text-sm font-medium", s.status === "todo" && "text-muted-foreground")}>{s.title}</p>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          <Button variant="outline" className="mt-5" onClick={() => toast.info("已为你转接服务方（示例）")}>联系服务方</Button>
        </Panel>
      </div>

      <Dialog open={missingOpen} onOpenChange={setMissingOpen}>
        <DialogContent>
          <DialogTitle>服务方回执暂缺</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="订单" value={order.id} strong />
            <InfoRow label="最近确认" value="服务方已接单" />
            <InfoRow label="当前打印进度" value="等待服务方回执" />
          </div>
          <div className="rounded-lg border border-border bg-secondary p-3 text-sm">
            <p className="font-medium text-foreground">制造进度未知</p>
            <p className="mt-1 text-muted-foreground">新回执到达后更新时间轴和预计交付。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMissingOpen(false)}>联系服务方</Button>
            <Button onClick={() => setMissingOpen(false)}>返回订单</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
