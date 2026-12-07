import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import type { AdminCommunity, AdminFavorite } from "@/lib/types";
import { Badge, EmptyState, Panel, Table, TD, TH, TR } from "@/components/ui";

export default function CommunityPage() {
  const [community, setCommunity] = useState<AdminCommunity[]>([]);
  const [favorites, setFavorites] = useState<AdminFavorite[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([adminApi.community(), adminApi.favorites()])
      .then(([c, f]) => { if (alive) { setCommunity(c); setFavorites(f); } })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, []);

  if (error) return <Panel title="加载失败" className="text-destructive">{error}</Panel>;

  return (
    <div className="space-y-6">
      <Panel title="社区发布" subtitle="客户发布到社区的模型作品及其归属。">
        {community.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR><TH>作品</TH><TH>归属客户</TH><TH>作者署名</TH><TH>制造方式</TH><TH>许可</TH><TH>点赞</TH><TH>被收藏</TH></TR>
            </thead>
            <tbody>
              {community.map((m) => (
                <TR key={m.id}>
                  <TD>
                    <p className="font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.version}</p>
                  </TD>
                  <TD>{m.authorUser ?? "—"}</TD>
                  <TD className="text-muted-foreground">{m.author}</TD>
                  <TD><Badge variant="secondary">{m.method}</Badge></TD>
                  <TD className="text-muted-foreground">{m.license}</TD>
                  <TD>{m.likes}</TD>
                  <TD>{m.favoriteCount ?? 0}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <Panel title="收藏记录" subtitle="客户收藏了哪些社区作品。">
        {favorites.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR><TH>客户</TH><TH>收藏作品</TH><TH>点赞</TH><TH>收藏时间</TH></TR>
            </thead>
            <tbody>
              {favorites.map((f) => (
                <TR key={f.id}>
                  <TD>{f.userName ?? "—"}</TD>
                  <TD className="font-medium">{f.modelName || f.modelId}</TD>
                  <TD>{f.likes ?? "—"}</TD>
                  <TD className="text-muted-foreground">{f.createdAt ? new Date(f.createdAt).toLocaleString("zh-CN") : "—"}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
