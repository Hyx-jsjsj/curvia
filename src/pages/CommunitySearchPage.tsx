import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel, Image } from "@/components/ui/page";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/context/useApp";
import { Star } from "lucide-react";
import { toast } from "sonner";

const FILTERS = [
  { group: "角色 / IP", value: "原创角色" },
  { group: "发型", value: "双卷发" },
  { group: "复杂度", value: "全部" },
  { group: "设备", value: "P2S / 无限制" },
  { group: "制造方式", value: "曲面、平面、混合" },
  { group: "许可", value: "个人使用可确认" },
];

export default function CommunitySearchPage() {
  const navigate = useNavigate();
  const { community } = useApp();
  const [empty, setEmpty] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggleLike = (id: string) => setLiked((p) => ({ ...p, [id]: !p[id] }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader title="搜索模型" subtitle="搜索「双卷发」"
        actions={<Button variant="outline" onClick={() => toast.success("搜索已保存（示例）")}>保存搜索</Button>} />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Panel title="筛选">
          <div className="space-y-4">
            {FILTERS.map((f) => (
              <div key={f.group} className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">{f.group}</p>
                <Select defaultValue={f.value}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={f.value}>{f.value}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full" onClick={() => toast.info("条件已清空（示例）")}>清空条件</Button>
          </div>
        </Panel>

        <div>
          {empty ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border border-card-border bg-card p-10 text-center">
              <p className="text-lg font-semibold">没有符合当前筛选的模型</p>
              <p className="text-sm text-muted-foreground">尝试放宽设备、许可或复杂度条件。</p>
              <Button onClick={() => setEmpty(false)}>清除筛选条件</Button>
            </div>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/5 px-2 py-1 text-xs text-primary">双卷发 <button type="button" onClick={() => setEmpty(true)}>×</button></span>
                <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/5 px-2 py-1 text-xs text-primary">个人使用 <button type="button" onClick={() => setEmpty(true)}>×</button></span>
                <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                  {community.length} 个匹配结果
                  <Select defaultValue="rel">
                    <SelectTrigger className="h-8 w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rel">相关性</SelectItem>
                      <SelectItem value="new">最近更新</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {community.map((m) => (
                  <button key={m.id} type="button" onClick={() => navigate(`/community/${m.id}`)}
                    className="rounded-xl border border-card-border bg-card overflow-hidden text-left hover-elevate">
                    <Image src={m.image} alt={m.name} className="h-40 w-full object-cover" />
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{m.name}</p>
                        <button type="button" onClick={(e) => { e.stopPropagation(); toggleLike(m.id); }}>
                          <Star className={`size-4 ${liked[m.id] ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">{m.author} · {m.version}</p>
                      <div className="mt-2 flex gap-2">
                        <Badge variant="secondary">{m.method}</Badge>
                        <Badge variant="outline">{m.license}</Badge>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <Button variant="outline" className="mt-4" onClick={() => toast.info("已加载更多（示例）")}>加载更多</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
