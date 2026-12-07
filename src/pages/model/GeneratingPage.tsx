import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow, ErrorAlert } from "@/components/ui/page";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/useApp";

const STEPS = [
  { key: "receive", label: "接收资料", desc: "图片、头型和生成要求已校验" },
  { key: "shape", label: "生成造型", desc: "正在构建头发外观与发束" },
  { key: "fit", label: "尺寸适配", desc: "保留外观特征，检查贴头区域" },
  { key: "mesh", label: "网格处理", desc: "整理模型对象，准备预览" },
];

export default function GeneratingPage() {
  const navigate = useNavigate();
  const { current } = useApp();
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  const done = !failed && progress >= 100;

  // 动态推进：按阶段分批递增百分比，直到 100%
  useEffect(() => {
    if (failed || done) return;
    const timer = setInterval(() => {
      setProgress((p) => Math.min(100, p + 2.5 + Math.random() * 5));
    }, 550);
    return () => clearInterval(timer);
  }, [failed, done]);

  // 4 个阶段各占 25%，按当前进度落到对应阶段
  const stage = Math.min(STEPS.length - 1, Math.floor(progress / 25));
  const remaining = Math.max(0, Math.ceil(((100 - progress) / 100) * 90));

  const retry = () => {
    setFailed(false);
    setProgress(0);
    toast.success("已重新提交生成任务");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb={`我的项目 / ${current.name}`}
        title={failed ? "AI 生成未完成" : done ? "AI 生成完成" : "AI 生成任务"}
        subtitle={failed ? "输入和项目草稿已保留。" : "可以离开当前页面，任务会保存在项目中。"}
        actions={<Button variant="outline" onClick={() => navigate("/dashboard")}>{failed || done ? "返回工作台" : "查看项目"}</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Panel>
          <div className="flex items-center justify-between">
            <h2 className="font-medium">任务 AI-0108</h2>
            {failed ? (
              <span className="rounded bg-destructive/10 px-2 py-0.5 text-xs text-destructive">生成失败</span>
            ) : done ? (
              <span className="rounded bg-success/10 px-2 py-0.5 text-xs text-success">已完成</span>
            ) : (
              <span className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground">生成造型</span>
            )}
          </div>

          {failed && (
            <div className="mt-4">
              <ErrorAlert title="网格处理失败" desc="背面参考图主体边缘被遮挡。请更换背面图，或沿用原资料重试。" />
            </div>
          )}

          {!failed && (
            <>
              <div className="mt-4 flex items-end gap-3">
                <span className="text-4xl font-semibold">{Math.floor(progress)}%</span>
              </div>
              <Progress value={progress} className="mt-3" />
              <p className="mt-2 text-xs text-muted-foreground">
                {done ? "模型已生成，可以进入预览。" : `预计剩余约 ${remaining} 秒`}
              </p>
            </>
          )}

          <div className="mt-6 space-y-5">
            {STEPS.map((s, i) => {
              const stepDone = failed ? i < 3 : done || i < stage;
              const active = !failed && !done && i === stage;
              const isFailed = failed && i === 3;
              return (
                <div key={s.key} className="flex gap-3">
                  {isFailed ? (
                    <XCircle className="mt-0.5 size-5 text-destructive" />
                  ) : stepDone ? (
                    <CheckCircle2 className="mt-0.5 size-5 text-success" />
                  ) : active ? (
                    <Loader2 className="mt-0.5 size-5 animate-spin text-primary" />
                  ) : (
                    <Circle className="mt-0.5 size-5 text-muted-foreground/40" />
                  )}
                  <div>
                    <p className={active ? "font-medium" : "text-muted-foreground"}>{s.label}</p>
                    <p className="text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex gap-2">
            {failed ? (
              <>
                <Button variant="outline" onClick={() => navigate("/model/upload")}>更换资料</Button>
                <Button onClick={retry}>重试生成</Button>
              </>
            ) : done ? (
              <>
                <Button variant="outline" onClick={() => navigate("/dashboard")}>返回工作台</Button>
                <Button onClick={() => navigate("/model/preview")}>查看生成结果</Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="text-destructive" onClick={() => toast.info("生成任务已取消")}>取消生成</Button>
                <Button variant="outline" onClick={() => navigate("/dashboard")}>返回工作台</Button>
              </>
            )}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="本次输入">
            <InfoRow label="项目" value={current.name} strong />
            <InfoRow label="档案版本" value="小禾 · H-02 v02" />
            <InfoRow label="参考图" value="3 张" />
            <InfoRow label="造型倾向" value="角色还原" />
          </Panel>
          <Panel title="生成历史">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>版本</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>v03</TableCell>
                  <TableCell className="text-muted-foreground">12 月 3 日 14:26</TableCell>
                  <TableCell><button type="button" className="text-primary hover:underline" onClick={() => navigate("/model/preview")}>查看</button></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>草稿</TableCell>
                  <TableCell className="text-muted-foreground">12 月 3 日 14:12</TableCell>
                  <TableCell><button type="button" className="text-primary hover:underline" onClick={retry}>以此重试</button></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Panel>
        </div>
      </div>
    </div>
  );
}
