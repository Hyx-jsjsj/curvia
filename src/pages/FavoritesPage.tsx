import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Image, Panel } from "@/components/ui/page";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApp } from "@/context/useApp";
import type { Favoriteable } from "@/context/AppContext";
import { cn } from "@/lib/utils";
import { Search, Star } from "lucide-react";
import { toast } from "sonner";

const TABS = ["收藏", "浏览历史", "已使用"];

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { community, favorites, toggleFavorite } = useApp();
  const [tab, setTab] = useState("已使用");

  // 「已使用」当前无对应后端记录，保留演示快照；收藏与浏览历史均来自后端。
  const USED = [
    { id: "WIG-012", name: "石墨灰双卷发", image: community[0]?.image ?? "", project: "石墨灰双卷发", used: "v1.2", latest: "v1.3 可比较", status: "快照已保存", tone: "success" as const, action: "打开项目" },
    { id: "WIG-014", name: "银灰短发", image: community[1]?.image ?? "", project: "银灰短发", used: "v2.0", latest: "v2.0", status: "条款变更需复核", tone: "warning" as const, action: "查看许可" },
    { id: "WIG-020", name: "夜色长卷发", image: community[2]?.image ?? "", project: "夜色长卷发", used: "v1.1", latest: "作品已下架", status: "保留来源记录", tone: "secondary" as const, action: "查看项目快照" },
  ];

  const favIds = new Set(favorites.map((f) => f.modelId));
  const favModels: Favoriteable[] = favorites.map((f) => ({
    id: f.modelId,
    name: f.name,
    author: f.author,
    version: f.version,
    image: f.image,
    method: f.method,
    license: f.license,
    tags: f.tags,
    likes: f.likes,
  }));
  const cards: Favoriteable[] = tab === "收藏" ? favModels : community;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="收藏与使用记录"
        subtitle="收藏、浏览和已经用于项目的模型都可从这里找回。"
        actions={<Button variant="outline" onClick={() => navigate("/community")}>浏览社区</Button>}
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          {TABS.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={cn("rounded-md border px-3 py-1.5 text-sm", tab === t ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>{t}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2 rounded-md border border-input bg-card px-3">
            <Search className="size-4 text-muted-foreground" />
            <input className="w-40 py-1.5 text-sm outline-none" placeholder="搜索模型" />
          </div>
          <Button variant="outline" className="text-destructive" onClick={() => toast.info("历史记录已清除（示例）")}>清除历史</Button>
        </div>
      </div>

      {tab === "已使用" ? (
        <Panel title="已用作品">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>模型</TableHead>
                <TableHead>项目</TableHead>
                <TableHead>已用版本</TableHead>
                <TableHead>最新版本</TableHead>
                <TableHead>许可状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {USED.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Image src={u.image} alt={u.name} className="size-12 rounded-lg object-cover" />
                      <div>
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.project}</TableCell>
                  <TableCell>{u.used}</TableCell>
                  <TableCell className="text-muted-foreground">{u.latest}</TableCell>
                  <TableCell><Badge variant={u.tone}>{u.status}</Badge></TableCell>
                  <TableCell><button type="button" className="text-primary hover:underline" onClick={() => navigate("/community")}>{u.action}</button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      ) : (
        cards.length === 0 ? (
          <Panel title={tab}>
            <p className="py-8 text-center text-sm text-muted-foreground">暂无{tab}记录。</p>
          </Panel>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((m) => {
              const fav = favIds.has(m.id);
              return (
                <Panel key={m.id} className="hover-elevate">
                  <Image src={m.image} alt={m.name} className="h-36 w-full rounded-lg object-cover" />
                  <div className="mt-3 flex items-center justify-between">
                    <p className="font-medium">{m.name}</p>
                    <button type="button" onClick={() => toggleFavorite(m)} className="text-muted-foreground hover:text-primary">
                      <Star className={cn("size-4", fav && "fill-primary text-primary")} />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">{m.author} · {m.version}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate(`/community/${m.id}`)}>查看</Button>
                    {fav ? (
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => toggleFavorite(m)}>取消收藏</Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => toggleFavorite(m)}>收藏</Button>
                    )}
                  </div>
                </Panel>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
