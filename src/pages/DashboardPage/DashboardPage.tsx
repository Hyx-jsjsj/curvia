import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApp } from "@/context/useApp";
import { PROJECT_STATUS_META, asset } from "@/data/mock";
import { Image } from "@/components/ui/image";
import { Plus, FlaskConical, Users, Search, SlidersHorizontal, Printer } from "lucide-react";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { account, order, projects } = useApp();
  const [empty, setEmpty] = useState(false);

  const actionByStatus: Record<string, { label: string; to: string }> = {
    plan: { label: "继续项目", to: "/plan" },
    draft: { label: "恢复草稿", to: "/model" },
    pending: { label: "查看生成结果", to: "/model/preview" },
    printing: { label: "查看订单", to: "/orders/progress" },
    assembling: { label: "打开装配", to: "/assemble" },
  };

  if (empty) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold">个人工作台</h1>
            <p className="mt-1 text-sm text-muted-foreground">创建项目后就可以在这里恢复草稿，查看订单和制造任务。</p>
          </div>
          <Button onClick={() => navigate("/model/new")}><Plus className="size-4" /> 新建项目</Button>
        </div>

        <section className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-card-border bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">开始你的第一个造型项目</h2>
          <p className="mt-2 text-sm text-muted-foreground">从参考图、导入模型或社区选模开始。</p>
          <Button className="mt-5" onClick={() => navigate("/model/new")}>新建造型项目</Button>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Users, title: "头型档案", desc: "为自己或家人保存尺寸及头型资料。", action: "添加头型档案", to: "/profiles" },
            { icon: Printer, title: "我的设备", desc: "可以保存离线配置，也可以添加实际设备。", action: "添加设备", to: "/devices" },
            { icon: FlaskConical, title: "单片曲面打印实验", desc: "已有实体发片可直接进入表面路径工作区。", action: "开始实验", to: "/plan/experiment" },
          ].map((c) => (
            <div key={c.title} className="rounded-xl border border-card-border bg-card p-5">
              <c.icon className="size-5 text-muted-foreground" />
              <p className="mt-3 font-medium">{c.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate(c.to)}>{c.action}</Button>
            </div>
          ))}
        </section>

        <button type="button" className="text-xs text-muted-foreground hover:underline" onClick={() => setEmpty(false)}>
          预览：有项目工作台
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">个人工作台</h1>
          <p className="mt-1 text-sm text-muted-foreground">{account?.name}，继续上次的造型项目，或开始新的定制。</p>
        </div>
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setEmpty(true)}>预览：空工作台</Button>
      </div>

      <section className="flex items-center justify-between rounded-xl bg-accent/40 p-6">
        <div>
          <h2 className="text-2xl font-semibold">从想做的造型开始。</h2>
          <p className="mt-2 text-sm text-muted-foreground">从参考图、已有模型或社区作品开始。</p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => navigate("/model/new")}><Plus className="size-4" /> 新建项目</Button>
            <Button variant="outline" onClick={() => navigate("/plan/experiment")}><FlaskConical className="size-4" /> 曲面打印实验</Button>
            <Button variant="outline" onClick={() => navigate("/profiles")}><Users className="size-4" /> 管理头型档案</Button>
          </div>
        </div>
        <Image src={asset("model-blue.png")} alt="造型预览" className="hidden h-44 w-44 rounded-lg object-cover lg:block" />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "参考图 AI 生成", desc: "上传参考图与造型描述，生成三维模型。", action: "上传资料", to: "/model/new" },
          { title: "导入已有模型", desc: "使用 STL、OBJ 或 3MF 文件，检查单位和网格。", action: "导入文件", to: "/model/import" },
          { title: "从社区选择模型", desc: "浏览造型、固定版本与许可，创建项目副本。", action: "浏览社区", to: "/community" },
        ].map((c) => (
          <div key={c.title} className="rounded-xl border border-card-border bg-card p-5">
            <p className="font-medium">{c.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
            <Button variant="ghost" className="mt-3 px-0 text-primary" onClick={() => navigate(c.to)}>{c.action}</Button>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-card-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="font-medium">最近项目</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm"><Search className="size-4" /> 搜索项目</Button>
              <Button variant="outline" size="sm"><SlidersHorizontal className="size-4" /> 筛选</Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">项目</TableHead>
                  <TableHead className="whitespace-nowrap">当前状态</TableHead>
                  <TableHead className="whitespace-nowrap">更新时间</TableHead>
                  <TableHead className="whitespace-nowrap">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((p) => {
                  const meta = PROJECT_STATUS_META[p.status];
                  const action = actionByStatus[p.status];
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Image src={p.image} alt={p.name} className="size-12 rounded-md object-cover" />
                          <div>
                            <p className="font-medium">{p.name}</p>
                            <p className="text-xs text-muted-foreground">{p.source}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant={meta.tone}>{meta.label}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{p.updatedAt}</TableCell>
                      <TableCell>
                        <Button variant="ghost" className="text-primary" onClick={() => navigate(action.to)}>{action.label}</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-xl border border-card-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">制造与设备</h2>
              <Button variant="ghost" className="px-0 text-primary" onClick={() => navigate("/devices")}>添加设备</Button>
            </div>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between"><span>云端订单 {order.id}</span><Badge>打印中</Badge></div>
              <div className="flex justify-between"><span>Bambu Lab P2S</span><Badge variant="outline">离线</Badge></div>
              <div className="flex justify-between"><span>补打任务 R-0108</span><Button variant="ghost" className="px-0 text-primary" onClick={() => navigate("/assemble/repair")}>待复核</Button></div>
            </div>
          </section>
          <section className="rounded-xl border border-card-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">社区与收藏</h2>
              <Button variant="ghost" className="px-0 text-primary" onClick={() => navigate("/community")}>社区推荐</Button>
            </div>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between"><span>我的收藏</span><Button variant="ghost" className="px-0 text-primary" onClick={() => navigate("/favorites")}>查看</Button></div>
              <div className="flex justify-between"><span>最近使用</span><span>蓝色短发 · 遮眼刘海</span></div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
