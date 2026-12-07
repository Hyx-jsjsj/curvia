import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "@/lib/api";
import { orderStatusMeta } from "@/lib/orderStatus";
import type { AdminOrder, AdminOverview, AdminUserSummary } from "@/lib/types";
import { Badge, EmptyState, PageHeader, Panel, StatCard, Table, TD, TH, TR } from "@/components/ui";

export default function OverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([adminApi.overview(), adminApi.users(), adminApi.orders()])
      .then(([o, u, ord]) => {
        if (!alive) return;
        setOverview(o);
        setUsers(u);
        setOrders(ord);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, []);

  if (error) return <Panel title="加载失败" className="text-destructive">{error}</Panel>;

  return (
    <div className="space-y-6">
      <PageHeader title="数据概览" subtitle="平台用户、订单、项目与社区内容的汇总指标。" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="注册用户" value={overview?.users ?? "—"} hint="C 端客户" />
        <StatCard label="进行中项目" value={overview?.projects ?? "—"} />
        <StatCard label="订单数" value={overview?.orders ?? "—"} />
        <StatCard label="订单总额" value={overview ? `¥${overview.orderTotal}` : "—"} />
        <StatCard label="社区发布" value={overview?.publishes ?? "—"} />
        <StatCard label="收藏记录" value={overview?.favorites ?? "—"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="最近用户" action={<Link to="/users" className="text-xs text-primary hover:underline">查看全部</Link>}>
          {users.length === 0 ? <EmptyState /> : (
            <Table>
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <TR><TH>用户</TH><TH>项目</TH><TH>订单</TH><TH>消费</TH></TR>
              </thead>
              <tbody>
                {users.slice(0, 5).map((u) => (
                  <TR key={u.id}>
                    <TD>
                      <Link to={`/users/${u.id}`} className="font-medium hover:underline">{u.name}</Link>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </TD>
                    <TD>{u.projectCount}</TD>
                    <TD>{u.orderCount}</TD>
                    <TD>¥{u.orderTotal}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>

        <Panel title="最近订单" action={<Link to="/orders" className="text-xs text-primary hover:underline">查看全部</Link>}>
          {orders.length === 0 ? <EmptyState /> : (
            <Table>
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <TR><TH>订单</TH><TH>客户</TH><TH>金额</TH><TH>状态</TH></TR>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <TR key={o.id}>
                    <TD>
                      <p className="font-medium">{o.projectName}</p>
                      <p className="text-xs text-muted-foreground">{o.id}</p>
                    </TD>
                    <TD>{o.userName ?? "—"}</TD>
                    <TD>¥{o.amount}</TD>
                    <TD><Badge variant={orderStatusMeta(o.status).tone}>{orderStatusMeta(o.status).label}</Badge></TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>
      </div>
    </div>
  );
}
