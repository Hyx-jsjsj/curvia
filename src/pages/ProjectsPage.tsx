import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader } from "@/components/ui/page";
import { PROJECT_STATUS_META } from "@/data/mock";
import { useApp } from "@/context/useApp";
import { Image } from "@/components/ui/image";
import { Plus, Search, SlidersHorizontal } from "lucide-react";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { projects } = useApp();
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="我的项目"
        subtitle="恢复未完成的造型，或从已有项目继续制造流程。"
        actions={<Button onClick={() => navigate("/model/new")}><Plus className="size-4" /> 新建项目</Button>}
      />

      <Panel>
        <div className="mb-4 flex gap-2">
          <Button variant="outline" size="sm"><Search className="size-4" /> 搜索项目</Button>
          <Button variant="outline" size="sm"><SlidersHorizontal className="size-4" /> 筛选</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const meta = PROJECT_STATUS_META[p.status];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate("/plan")}
                className="rounded-xl border border-card-border bg-card p-4 text-left hover-elevate"
              >
                <Image src={p.image} alt={p.name} className="h-36 w-full rounded-lg object-cover" />
                <div className="mt-3 flex items-center justify-between">
                  <p className="font-medium">{p.name}</p>
                  <Badge variant={meta.tone}>{meta.label}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{p.source} · {p.version}</p>
                <p className="mt-1 text-xs text-muted-foreground">更新于 {p.updatedAt}</p>
              </button>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
