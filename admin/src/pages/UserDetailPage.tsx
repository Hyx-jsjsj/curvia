import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { adminApi } from "@/lib/api";
import { orderStatusMeta, projectStatusMeta } from "@/lib/orderStatus";
import type { UserDetail } from "@/lib/types";
import { Badge, EmptyState, PageHeader, Panel, Table, TD, TH, TR } from "@/components/ui";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let alive = true;
    adminApi.userDetail(id)
      .then((d) => { if (alive) setDetail(d); })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, [id]);

  if (error) return <Panel title="加载失败" className="text-destructive">{error}</Panel>;
  if (!detail) return <Panel>加载中…</Panel>;

  const { user, profiles, projects, orders, cart, publishes, favorites } = detail;

  return (
    <div className="space-y-6">
      <Link to="/users" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> 返回用户列表
      </Link>
      <PageHeader
        title={user.name}
        subtitle={`${user.email || "无邮箱"} · 注册于 ${user.createdAt ? new Date(user.createdAt).toLocaleString("zh-CN") : "—"}`}
        action={<Badge variant="secondary">C 端客户</Badge>}
      />

      <Panel title="头型档案" subtitle={`${profiles.length} 份`}>
        {profiles.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR><TH>档案</TH><TH>头围</TH><TH>扫描</TH><TH>来源</TH><TH>照片数</TH></TR>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <TR key={p.id}>
                  <TD className="font-medium">{p.name}</TD>
                  <TD>{p.headCircumference || "—"}</TD>
                  <TD><Badge variant={p.scan === "saved" ? "success" : "warning"}>{p.scan === "saved" ? "已保存" : "待扫描"}</Badge></TD>
                  <TD>{p.source === "personal" ? "个人" : "标准"}</TD>
                  <TD>{p.photosCount}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="项目" subtitle={`${projects.length} 个`}>
          {projects.length === 0 ? <EmptyState /> : (
            <Table>
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <TR><TH>项目</TH><TH>状态</TH><TH>版本</TH></TR>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <TR key={p.id}>
                    <TD>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.subject}</p>
                    </TD>
                    <TD><Badge variant={projectStatusMeta(p.status).tone}>{projectStatusMeta(p.status).label}</Badge></TD>
                    <TD>{p.version || "—"}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>

        <Panel title="订单" subtitle={`${orders.length} 笔`}>
          {orders.length === 0 ? <EmptyState /> : (
            <Table>
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <TR><TH>订单</TH><TH>金额</TH><TH>状态</TH></TR>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <TR key={o.id}>
                    <TD>
                      <p className="font-medium">{o.projectName}</p>
                      <p className="text-xs text-muted-foreground">{o.id}</p>
                    </TD>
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
        <Panel title="购物车遗留" subtitle={`${cart.length} 项`}>
          {cart.length === 0 ? <EmptyState /> : (
            <Table>
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <TR><TH>商品</TH><TH>单价</TH><TH>数量</TH></TR>
              </thead>
              <tbody>
                {cart.map((c) => (
                  <TR key={c.id}>
                    <TD className="font-medium">{c.projectName}</TD>
                    <TD>¥{c.price}</TD>
                    <TD>{c.count}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>

        <Panel title="社区发布" subtitle={`${publishes.length} 件`}>
          {publishes.length === 0 ? <EmptyState /> : (
            <Table>
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <TR><TH>作品</TH><TH>作者</TH><TH>点赞</TH></TR>
              </thead>
              <tbody>
                {publishes.map((m) => (
                  <TR key={m.id}>
                    <TD className="font-medium">{m.name}</TD>
                    <TD className="text-muted-foreground">{m.author}</TD>
                    <TD>{m.likes}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>
      </div>

      <Panel title="收藏" subtitle={`${favorites.length} 条`}>
        {favorites.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR><TH>收藏作品</TH><TH>点赞</TH></TR>
            </thead>
            <tbody>
              {favorites.map((f) => (
                <TR key={f.id}>
                  <TD className="font-medium">{f.modelName || f.modelId}</TD>
                  <TD>{f.likes ?? "—"}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
