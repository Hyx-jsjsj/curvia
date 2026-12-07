import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Image, Panel } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { ChevronDown, Star } from "lucide-react";

export default function AuthorPage() {
  const navigate = useNavigate();
  const { community } = useApp();
  const author = community[0]?.author ?? "";

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title={author}
        subtitle="原创角色假发造型与制造资料"
        actions={<Button variant="outline" onClick={() => navigate("/community")}>返回作品详情</Button>}
      />

      <Panel>
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">{author.slice(0, 1)}</span>
          <div>
            <p className="text-lg font-semibold">{author}</p>
            <p className="mt-1 text-sm text-muted-foreground">发布自制作品，记录不同零件与制造方式。</p>
            <div className="mt-2 flex gap-2">
              <Badge variant="default">已发布作品</Badge>
              <Badge variant="outline">衍生关系</Badge>
            </div>
          </div>
        </div>
      </Panel>

      <div className="flex items-center justify-between">
        <PageHeader title="作品" />
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          排序
          <Button variant="outline" size="sm">最近更新 <ChevronDown className="size-3" /></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {community.map((m) => (
          <button key={m.id} type="button" onClick={() => navigate(`/community/${m.id}`)}
            className="rounded-xl border border-card-border bg-card overflow-hidden text-left hover-elevate">
            <Image src={m.image} alt={m.name} className="h-48 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">{m.name}</p>
                <Star className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{m.author} · {m.version}</p>
              <div className="mt-2 flex gap-2"><Badge variant="secondary">{m.method}</Badge><Badge variant="outline">{m.license}</Badge></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
