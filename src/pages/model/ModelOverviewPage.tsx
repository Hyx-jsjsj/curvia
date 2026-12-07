import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, Image } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { PROJECT_STATUS_META } from "@/data/mock";

const STEPS = [
  { title: "选择来源", route: "/model/new", desc: "参考图 AI 生成、导入已有模型，或从社区选模。" },
  { title: "上传 / 导入", route: "/model/upload", desc: "补充正面与多角度参考图；也可载入 STL / OBJ / 3MF。", alt: "/model/import", altLabel: "导入模型" },
  { title: "AI 生成", route: "/model/generating", desc: "生成三维造型，任务会保存在项目中。" },
  { title: "预览与编辑", route: "/model/preview", desc: "核对各视角造型，进入三维编辑调整细节。" },
  { title: "头型适配", route: "/fit/adapt", desc: "按个人头围调整内表面，并对照原作适配结果。" },
];

export default function ModelOverviewPage() {
  const navigate = useNavigate();
  const { projects, profiles, community, current } = useApp();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="造型工作台"
        subtitle="从参考图、已有模型或社区作品开始，完成生成、预览编辑与头型适配。"
        actions={<Button onClick={() => navigate("/model/new")}>新建项目</Button>}
      />

      {/* 统计概览 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Panel>
          <p className="text-xs text-muted-foreground">我的项目</p>
          <p className="mt-1 text-lg font-semibold">{projects.length} 个</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted-foreground">头型档案</p>
          <p className="mt-1 text-lg font-semibold">{profiles.length} 份</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted-foreground">社区可选模型</p>
          <p className="mt-1 text-lg font-semibold">{community.length} 个</p>
        </Panel>
        <Panel>
          <p className="text-xs text-muted-foreground">当前造型</p>
          <p className="mt-1 text-lg font-semibold">{current.version}</p>
          <p className="text-xs text-muted-foreground">{current.subject}</p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* 当前造型 */}
          <Panel title="当前造型">
            <div className="flex items-center gap-3">
              <Image src={current.modelImage} alt={current.name} className="size-14 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium">{current.name}</p>
                <p className="text-xs text-muted-foreground">{current.source} · {current.version}</p>
              </div>
            </div>
            <div className="mt-4 divide-y text-sm">
              <InfoRow label="对象" value={current.subject} />
              <InfoRow label="头围" value={current.headCircumference} />
              <InfoRow label="材料" value={current.material} />
              <InfoRow label="分片" value={current.slice} />
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => navigate("/model/preview")}>查看预览</Button>
              <Button variant="outline" onClick={() => navigate("/model/edit")}>继续编辑</Button>
            </div>
          </Panel>

          {/* 造型流程 */}
          <Panel title="造型流程">
            <div className="grid gap-3 sm:grid-cols-2">
              {STEPS.map((step, i) => (
                <div key={step.title} className="rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">步骤 {i + 1}</span>
                    {step.alt && (
                      <Button variant="ghost" size="sm" className="px-0 text-xs text-primary" onClick={() => navigate(step.alt!)}>
                        {step.altLabel}
                      </Button>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium">{step.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{step.desc}</p>
                  <Button variant="ghost" size="sm" className="mt-3 px-0 text-primary" onClick={() => navigate(step.route)}>
                    进入 →
                  </Button>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          {/* 我的项目 */}
          <Panel title="我的项目" action={
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => navigate("/projects")}>全部项目</Button>
          }>
            <div className="space-y-2">
              {projects.map((p) => {
                const meta = PROJECT_STATUS_META[p.status] ?? { label: p.status, tone: "outline" as const };
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => navigate("/projects")}
                    className="flex w-full items-center gap-3 rounded-lg border border-border p-2 text-left hover:border-primary/40"
                  >
                    <Image src={p.image} alt={p.name} className="size-10 rounded-md object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.source} · {p.version}</p>
                    </div>
                    <Badge variant={meta.tone}>{meta.label}</Badge>
                  </button>
                );
              })}
              {projects.length === 0 && (
                <p className="text-sm text-muted-foreground">还没有项目，从新建项目开始。</p>
              )}
            </div>
          </Panel>

          {/* 头型档案 */}
          <Panel title="头型档案" action={
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => navigate("/profiles")}>管理档案</Button>
          }>
            <div className="divide-y text-sm">
              {profiles.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.headCircumference}</p>
                  </div>
                  <Badge variant={p.scan === "saved" ? "success" : "secondary"}>
                    {p.scan === "saved" ? "已保存" : "待扫描"}
                  </Badge>
                </div>
              ))}
            </div>
          </Panel>

          {/* 社区带入 */}
          <Panel title="从社区带入">
            <p className="text-sm text-muted-foreground">浏览可定制造型，核对作者、固定版本与许可后创建项目副本。</p>
            <Button variant="outline" className="mt-3 w-full" onClick={() => navigate("/community")}>浏览社区模型</Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
