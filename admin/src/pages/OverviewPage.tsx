import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "@/lib/api";
import { orderStatusMeta } from "@/lib/orderStatus";
import type { AdminModelAsset, AdminOrder, AdminOverview, AdminSliceJob, AdminUserSummary } from "@/lib/types";
import { Badge, EmptyState, PageHeader, Panel, StatCard, Table, TD, TH, TR } from "@/components/ui";

export default function OverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [assets, setAssets] = useState<AdminModelAsset[]>([]);
  const [job, setJob] = useState<AdminSliceJob | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([
      adminApi.overview(), adminApi.users(), adminApi.orders(),
      adminApi.modelAssets(), adminApi.sliceJobLatest(),
    ])
      .then(([o, u, ord, a, j]) => {
        if (!alive) return;
        setOverview(o);
        setUsers(u);
        setOrders(ord);
        setAssets(a);
        setJob(j);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, []);

  const countKind = (kind: string) => assets.filter((a) => a.kind === kind).length;
  const fmt = (n?: number, digits = 0) => (n == null ? "—" : Number(n).toLocaleString(undefined, { maximumFractionDigits: digits }));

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

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="三维网格资产" subtitle="大网格存静态目录，库内只存引用与几何统计。">
          {assets.length === 0 ? <EmptyState text="暂无网格资产" /> : (
            <>
              <div className="mb-4 grid grid-cols-3 gap-3">
                <StatCard label="曲面基底" value={countKind("base")} />
                <StatCard label="弧形试片" value={countKind("trial")} />
                <StatCard label="主体分片" value={countKind("part")} />
              </div>
              <Table>
                <thead className="border-b border-border text-left text-xs text-muted-foreground">
                  <TR><TH>编号</TH><TH>名称</TH><TH>面数</TH><TH>包围尺寸</TH></TR>
                </thead>
                <tbody>
                  {assets.slice(0, 6).map((a) => (
                    <TR key={a.id}>
                      <TD className="font-medium">{a.code}</TD>
                      <TD>{a.name}</TD>
                      <TD>{a.triangles ? fmt(a.triangles) : "—"}</TD>
                      <TD>{a.sizeMm || "—"}</TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            </>
          )}
        </Panel>

        <Panel title="最新切片轨迹" subtitle="预计算挤出路径的库存统计与送机状态。">
          {!job ? <EmptyState text="暂无切片轨迹" /> : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{job.label}</p>
                  <p className="text-xs text-muted-foreground">{job.version}</p>
                </div>
                <Badge variant={job.machineReady ? "success" : "warning"}>
                  {job.machineReady ? "可送机" : "不可送机"}
                </Badge>
              </div>
              <Table>
                <tbody>
                  <TR><TD>采样点</TD><TD className="text-right">{fmt(job.sampled)}</TD></TR>
                  <TR><TD>可用点</TD><TD className="text-right">{fmt(job.usable)}</TD></TR>
                  <TR><TD>未支撑点</TD><TD className="text-right">{fmt(job.unsupported)}</TD></TR>
                  <TR><TD>路径段数</TD><TD className="text-right">{fmt(job.stats.segments)}</TD></TR>
                  <TR><TD>路径长度</TD><TD className="text-right">{job.stats.lengthMm ? `${fmt(job.stats.lengthMm, 1)} mm` : "—"}</TD></TR>
                </tbody>
              </Table>
              {job.warnings.length > 0 && (
                <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs">
                  <p className="font-medium text-warning">待复核事项</p>
                  <ul className="mt-1 list-disc pl-4 text-muted-foreground">
                    {job.warnings.map((w) => <li key={w}>{w}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
