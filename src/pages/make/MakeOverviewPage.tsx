import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, Image } from "@/components/ui/page";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useApp } from "@/context/useApp";
import type { OrderStatus } from "@/data/types";
import type { IDevice, ITaskRow } from "@/data/mock";

const ORDER_META: Record<OrderStatus, { label: string; tone: "secondary" | "default" | "warning" | "success" }> = {
  submitted: { label: "已提交", tone: "secondary" },
  printing: { label: "打印中", tone: "default" },
  postprocess: { label: "后处理", tone: "warning" },
  done: { label: "已完成", tone: "success" },
};

const TASK_TONE: Record<ITaskRow["status"], "success" | "default" | "secondary" | "warning" | "destructive"> = {
  已完成: "success",
  制造中: "default",
  就绪: "default",
  待参数: "secondary",
  待切片: "secondary",
  结果过期: "warning",
  预检受阻: "destructive",
};

const DEVICE_TONE: Record<IDevice["mode"], "success" | "outline" | "secondary" | "destructive"> = {
  已连接: "success",
  离线配置: "outline",
  离线: "secondary",
  连接失败: "destructive",
};

const STAGE_ENTRIES = [
  { title: "装配指南", desc: "清点零件、拼合刘海分片并检查连接", route: "/assemble" },
  { title: "项目归档", desc: "保留可追溯的制造与装配记录，按需补打", route: "/archive" },
];

export default function MakeOverviewPage() {
  const navigate = useNavigate();
  const { order, cart, devices, tasks } = useApp();

  const orderMeta = ORDER_META[order.status] ?? ORDER_META.submitted;
  const connected = devices.filter((d) => d.mode === "已连接").length;
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.count, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="制造与订单"
        subtitle="汇总购物车报价、云端订单、设备连接与逐件制造任务，进入装配与归档。"
        actions={
          <Button variant="outline" onClick={() => navigate("/orders")}>全部订单</Button>
        }
      />

      {/* 统计概览 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel>
          <p className="text-xs text-muted-foreground">当前订单</p>
          <p className="mt-1 text-lg font-semibold">{order.id}</p>
          <Badge variant={orderMeta.tone} className="mt-1">{orderMeta.label}</Badge>
        </Panel>
        <Panel>
          <p className="text-xs text-muted-foreground">购物车</p>
          <p className="mt-1 text-lg font-semibold">{cart.length} 件</p>
          <p className="text-xs text-muted-foreground">¥{cartTotal.toFixed(2)}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted-foreground">设备</p>
          <p className="mt-1 text-lg font-semibold">{devices.length} 台</p>
          <p className="text-xs text-muted-foreground">{connected} 台已连接</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted-foreground">制造任务</p>
          <p className="mt-1 text-lg font-semibold">{tasks.length} 项</p>
          <p className="text-xs text-muted-foreground">含主体分片与试片</p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* 当前订单 */}
          <Panel title="当前订单">
            <div className="flex items-center gap-3">
              <Image src={order.image} alt={order.projectName} className="size-14 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium">{order.projectName}</p>
                <p className="text-xs text-muted-foreground">{order.cloudTask} · {order.subject}</p>
              </div>
              <Badge variant={orderMeta.tone}>{orderMeta.label}</Badge>
            </div>
            <div className="mt-4 divide-y text-sm">
              <InfoRow label="路线" value="云端打印" />
              <InfoRow label="材料" value={order.material} />
              <InfoRow label="分片" value={order.slice} />
              <InfoRow label="版本" value={order.version} />
              <InfoRow label="预计交付" value={order.eta} />
              <InfoRow label="应付金额" value={`¥${order.amount.toFixed(2)}`} strong />
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => navigate("/orders/progress")}>查看进度</Button>
              <Button variant="outline" onClick={() => navigate("/cart")}>去结算</Button>
            </div>
          </Panel>

          {/* 制造任务 */}
          <Panel title="逐件制造任务">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>零件</TableHead>
                  <TableHead>方式</TableHead>
                  <TableHead>设备</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.part}</TableCell>
                    <TableCell className="text-muted-foreground">{t.method}</TableCell>
                    <TableCell className="text-muted-foreground">{t.device}</TableCell>
                    <TableCell><Badge variant={TASK_TONE[t.status] ?? "secondary"}>{t.status}</Badge></TableCell>
                  </TableRow>
                ))}
                {tasks.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">暂无制造任务</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Panel>
        </div>

        <div className="space-y-6">
          {/* 购物车 */}
          <Panel title="购物车" action={
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => navigate("/cart")}>去结算</Button>
          }>
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground">购物车为空，可从社区或项目加入零件清单。</p>
            ) : (
              <div className="divide-y text-sm">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium">{item.projectName}</p>
                      <p className="text-xs text-muted-foreground">{item.material} · {item.slice}</p>
                    </div>
                    <span className="text-muted-foreground">¥{(item.price * item.count).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {/* 设备 */}
          <Panel title="设备连接" action={
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => navigate("/devices")}>管理设备</Button>
          }>
            <div className="space-y-2">
              {devices.map((d) => (
                <div key={d.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{d.name}</span>
                  <Badge variant={DEVICE_TONE[d.mode] ?? "secondary"}>{d.mode}</Badge>
                </div>
              ))}
            </div>
            <Button variant="outline" className="mt-3 w-full" onClick={() => navigate("/monitor")}>实时打印监控</Button>
          </Panel>

          {/* 后续环节 */}
          <Panel title="后续环节">
            <div className="space-y-2">
              {STAGE_ENTRIES.map((s) => (
                <button
                  key={s.route}
                  type="button"
                  onClick={() => navigate(s.route)}
                  className="w-full rounded-lg border border-border p-3 text-left hover:border-primary/40"
                >
                  <p className="text-sm font-medium">{s.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
