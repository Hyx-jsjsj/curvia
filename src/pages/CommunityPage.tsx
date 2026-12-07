import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel } from "@/components/ui/page";
import { Image } from "@/components/ui/image";
import { COMMUNITY_TAGS, asset } from "@/data/mock";
import { useApp } from "@/context/useApp";
import { cn } from "@/lib/utils";
import { Search, Star } from "lucide-react";
import { toast } from "sonner";

export default function CommunityPage() {
  const navigate = useNavigate();
  const { community } = useApp();
  const [tag, setTag] = useState("推荐");
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggleLike = (id: string) => setLiked((p) => ({ ...p, [id]: !p[id] }));

  const methodTone = (m: string) => (m === "混合制造" || m === "曲面制造" ? "default" : "secondary");
  const licenseBadge = (l: string) => {
    if (l === "设备未知") return <Badge variant="warning">{l}</Badge>;
    if (l === "作者声明") return <Badge variant="outline">{l}</Badge>;
    if (l === "许可待确认") return <Badge variant="warning">{l}</Badge>;
    return <Badge variant="secondary">{l}</Badge>;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="造型社区"
        subtitle="浏览可用于定制的假发造型，查看作者、版本与许可。"
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/favorites")}>我的收藏</Button>
            <Button onClick={() => navigate("/publish")}>上传作品</Button>
          </>
        }
      />

      <section className="flex items-center justify-between gap-6 rounded-xl bg-accent/30 p-8">
        <div className="flex-1">
          <h2 className="text-2xl font-semibold">找到下一顶想做的假发。</h2>
          <p className="mt-2 text-sm text-muted-foreground">按角色、发型或制造方式查找。</p>
          <p className="mt-4 text-sm font-medium">搜索作品</p>
          <div className="mt-2 flex max-w-md gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-md border border-input bg-card px-3">
              <Search className="size-4 text-muted-foreground" />
              <input className="w-full py-2 text-sm outline-none" placeholder="角色、发型、关键词或作者" />
            </div>
            <Button onClick={() => navigate("/community/search")}>搜索</Button>
          </div>
        </div>
        <Image src={asset("wig-side.png")} alt="造型预览" className="hidden h-44 w-44 rounded-lg object-cover lg:block" />
      </section>

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {COMMUNITY_TAGS.map((t) => (
            <button key={t} type="button" onClick={() => setTag(t)}
              className={cn("rounded-md border px-3 py-1.5 text-sm", tag === t ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>
              {t}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">推荐依据：相关性与近期收藏</span>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {community.map((m) => (
          <div key={m.id} className="rounded-xl border border-card-border bg-card overflow-hidden hover-elevate">
            <button type="button" onClick={() => navigate(`/community/${m.id}`)} className="block w-full">
              <Image src={m.image} alt={m.name} className="h-48 w-full object-cover" />
            </button>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">{m.name}</p>
                <button type="button" onClick={() => toggleLike(m.id)} className="text-muted-foreground hover:text-primary">
                  <Star className={cn("size-4", liked[m.id] && "fill-primary text-primary")} />
                </button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{m.author} · {m.version}</p>
              <div className="mt-2 flex gap-2">
                <Badge variant={methodTone(m.method)}>{m.method}</Badge>
                {licenseBadge(m.license)}
              </div>
            </div>
          </div>
        ))}
      </section>

      <Panel>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">从作品创建你的定制项目</p>
            <p className="mt-1 text-xs text-muted-foreground">选模时会固定作品版本并保存许可快照。</p>
          </div>
          <Button variant="outline" onClick={() => toast.info("原型演示：浏览所有模型")}>浏览所有模型</Button>
        </div>
      </Panel>
    </div>
  );
}
