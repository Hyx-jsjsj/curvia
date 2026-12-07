import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/ui/page";
import { Sparkles, FileBox, LayoutGrid, Upload } from "lucide-react";
import { toast } from "sonner";

export default function NewProjectPage() {
  const navigate = useNavigate();

  const entries = [
    {
      icon: Sparkles,
      title: "参考图 AI 生成",
      desc: "上传参考图与造型描述，生成三维模型。",
      action: "上传参考图",
      to: "/model/upload",
    },
    {
      icon: FileBox,
      title: "导入已有模型",
      desc: "使用 STL、OBJ 或 3MF 文件，检查单位和网格。",
      action: "导入模型",
      to: "/model/import",
    },
    {
      icon: LayoutGrid,
      title: "从社区选择模型",
      desc: "浏览造型、固定版本与许可，创建项目副本。",
      action: "浏览社区",
      to: "/community",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="新建项目"
        subtitle="选择一个造型来源。三条路径都可以进入造型适配与制造。"
        actions={<Button variant="outline" onClick={() => navigate("/dashboard")}>取消</Button>}
      />

      <section className="grid gap-4 md:grid-cols-3">
        {entries.map((e) => {
          const Icon = e.icon;
          return (
            <Panel key={e.title} className="hover-elevate">
              <div className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </div>
              <h3 className="mt-4 font-medium">{e.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{e.desc}</p>
              <Button className="mt-4" onClick={() => navigate(e.to)}>{e.action}</Button>
            </Panel>
          );
        })}
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Panel title="导入文件">
          <button
            type="button"
            onClick={() => toast.info("原型演示：请选择本地 STL / OBJ / 3MF 文件")}
            className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-input bg-accent/20 px-6 py-10 text-center"
          >
            <p className="font-medium">拖放 STL、OBJ 或 3MF 到这里</p>
            <p className="mt-1 text-xs text-muted-foreground">导入后核对尺寸单位、网格与对象。</p>
            <span className="mt-4 inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-1.5 text-sm">
              <Upload className="size-4" /> 选择本地文件
            </span>
          </button>
        </Panel>

        <Panel title="从社区带入的模型">
          <div className="divide-y">
            <div className="flex justify-between py-2 text-sm"><span className="text-muted-foreground">固定版本</span><span className="font-medium">WIG-012 · v1.2</span></div>
            <div className="flex justify-between py-2 text-sm"><span className="text-muted-foreground">作者</span><span className="font-medium">青禾造型工作室</span></div>
            <div className="flex justify-between py-2 text-sm"><span className="text-muted-foreground">许可</span><span className="font-medium">建项前核验</span></div>
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium">单片曲面打印实验</h3>
            <p className="mt-1 text-sm text-muted-foreground">已有实体发片可直接标记区域、计算表面路径与预检。</p>
          </div>
          <Button variant="outline" onClick={() => navigate("/plan/experiment")}>进入实验工作区</Button>
        </div>
      </Panel>
    </div>
  );
}
