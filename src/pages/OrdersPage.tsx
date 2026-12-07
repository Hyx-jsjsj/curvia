import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, Image } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { orderStatusMeta } from "@/data/mock";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

export default function OrdersPage() {
  const navigate = useNavigate();
  const { order } = useApp();
  const orderMeta = orderStatusMeta(order.status);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader title="制造与订单" subtitle="本地制造任务与云端打印订单汇总。" />

      <Panel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>订单 / 任务</TableHead>
              <TableHead>项目</TableHead>
              <TableHead>路线</TableHead>
              <TableHead>版本</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">{order.id}<br /><span className="text-xs text-muted-foreground">{order.cloudTask}</span></TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Image src={order.image} alt={order.projectName} className="size-10 rounded-md object-cover" />
                  {order.projectName}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">云端打印</TableCell>
              <TableCell className="text-muted-foreground">{order.version}</TableCell>
              <TableCell><Badge variant={orderMeta.tone}>{orderMeta.label}</Badge></TableCell>
              <TableCell><Button variant="ghost" className="text-primary" onClick={() => navigate("/orders/progress")}>查看进度</Button></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">RUN-0108</TableCell>
              <TableCell>夜色长卷发</TableCell>
              <TableCell className="text-muted-foreground">本地设备</TableCell>
              <TableCell className="text-muted-foreground">v1.0</TableCell>
              <TableCell><Badge variant="secondary">待装配</Badge></TableCell>
              <TableCell><Button variant="ghost" className="text-primary" onClick={() => navigate("/assemble")}>装配指南</Button></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Panel>
    </div>
  );
}
