import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { adminApi } from "@/lib/api";
import type { AdminUserSummary } from "@/lib/types";
import { EmptyState, PageHeader, Panel, Table, TD, TH, TR } from "@/components/ui";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminApi.users()
      .then((u) => { if (alive) setUsers(u); })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, query]);

  if (error) return <Panel title="加载失败" className="text-destructive">{error}</Panel>;

  return (
    <div className="space-y-6">
      <PageHeader title="用户与档案" subtitle="全部 C 端客户及其档案、项目、订单、发布与收藏汇总。" />
      <Panel>
        <div className="mb-4 flex items-center gap-2 rounded-md border border-input bg-background px-3 w-64">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索姓名或邮箱"
            className="w-full py-2 text-sm outline-none"
          />
        </div>
        {filtered.length === 0 ? <EmptyState text="无匹配用户" /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR>
                <TH>用户</TH><TH>档案</TH><TH>项目</TH><TH>订单</TH><TH>消费</TH><TH>发布</TH><TH>收藏</TH><TH></TH>
              </TR>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <TR key={u.id}>
                  <TD>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </TD>
                  <TD>{u.profileCount}</TD>
                  <TD>{u.projectCount}</TD>
                  <TD>{u.orderCount}</TD>
                  <TD>¥{u.orderTotal}</TD>
                  <TD>{u.publishCount}</TD>
                  <TD>{u.favoriteCount}</TD>
                  <TD>
                    <Link to={`/users/${u.id}`} className="text-primary hover:underline">查看详情</Link>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
