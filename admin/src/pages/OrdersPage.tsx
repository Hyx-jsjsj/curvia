import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import type { AdminOrder } from "@/lib/types";
import { Badge, EmptyState, PageHeader, Panel, StatCard, Table, TD, TH, TR } from "@/components/ui";

const statusTone = (status: string) => {
  if (status === "done") return "success";
  if (status === "printing" || status === "postprocess") return "warning";
  return "secondary";
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminApi.orders()
      .then((o) => { if (alive) setOrders(o); })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, []);

  if (error) return <Panel title="加载失败" className="text-destructive">{error}</Panel>;

  const total = orders.reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="订单与金额" subtitle="全部客户订单、金额与制造状态。" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="订单总数" value={orders.length} />
        <StatCard label="订单总额" value={`¥${total}`} />
        <StatCard label="进行中" value={orders.filter((o) => o.status !== "done").length} />
      </div>

      <Panel>
        {orders.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR>
                <TH>订单 / 项目</TH><TH>客户</TH><TH>头围</TH><TH>金额</TH><TH>材料</TH><TH>版本</TH><TH>状态</TH><TH>ETA</TH>
              </TR>
            </thead>
            <tbody>
              {orders.map((o) => (
                <TR key={o.id}>
                  <TD>
                    <p className="font-medium">{o.projectName}</p>
                    <p className="text-xs text-muted-foreground">{o.id} · {o.cloudTask}</p>
                  </TD>
                  <TD>
                    <p>{o.userName ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{o.userEmail || ""}</p>
                  </TD>
                  <TD>{o.headCircumference || "—"}</TD>
                  <TD className="font-medium">¥{o.amount}</TD>
                  <TD className="text-muted-foreground">{o.material || "—"}</TD>
                  <TD>{o.version || "—"}</TD>
                  <TD><Badge variant={statusTone(o.status)}>{o.status}</Badge></TD>
                  <TD className="text-muted-foreground">{o.eta || "—"}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
