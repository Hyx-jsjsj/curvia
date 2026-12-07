import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, Textarea } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const RIGHTS = [
  { item: "个人使用", term: "允许的项目用途", source: "原条款 §2" },
  { item: "修改 / 衍生", term: "需作者确认", source: "原条款 §3" },
  { item: "再分发 / 商业使用", term: "未知", source: "尚无授权记录" },
  { item: "署名", term: "需保留作者与原作", source: "原条款 §4" },
];

const CHAIN = [
  { title: "原作者 · 青禾造型工作室", desc: "模型 WIG-012 v1.2", state: "done" },
  { title: "项目副本", desc: "私人适配 FIT-v02", state: "current" },
  { title: "公开发布", desc: "当前无发布许可", state: "todo" },
];

export default function LicensePage() {
  const navigate = useNavigate();
  const [reason, setReason] = useState("版权或授权疑问");
  const [detail, setDetail] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="许可与衍生来源"
        subtitle="核对模型可使用的范围，必要时联系权利人或举报。"
        actions={<Button variant="outline" onClick={() => navigate("/community")}>返回详情</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="许可范围">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-medium">WIG-012 · v1.2</span>
              <Badge variant="warning">需重新核验</Badge>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>权利项</TableHead>
                  <TableHead>条款记录</TableHead>
                  <TableHead>来源</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RIGHTS.map((r) => (
                  <TableRow key={r.item}>
                    <TableCell className="font-medium">{r.item}</TableCell>
                    <TableCell className="text-muted-foreground">{r.term}</TableCell>
                    <TableCell className="text-muted-foreground">{r.source}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => navigate("/community")}>打开原条款</button>
          </Panel>

          <Panel title="来源链">
            <ol className="space-y-4">
              {CHAIN.map((c) => (
                <li key={c.title} className="flex items-start gap-3">
                  {c.state === "done" ? <CheckCircle2 className="mt-0.5 size-5 text-success" />
                    : c.state === "current" ? <Circle className="mt-0.5 size-5 fill-primary text-primary-foreground" />
                    : <Circle className="mt-0.5 size-5 text-muted-foreground/40" />}
                  <div>
                    <p className={cn("text-sm font-medium", c.state === "todo" && "text-muted-foreground")}>{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <Panel title="举报作品">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-sm">举报原因</span>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="copyright">版权或授权疑问</SelectItem>
                  <SelectItem value="violation">违规内容</SelectItem>
                  <SelectItem value="broken">失效资源</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm">说明</span>
              <Textarea value={detail} onChange={(e) => setDetail(e.target.value)} rows={3} placeholder="填写可核查的事实和链接" />
            </div>
            <div className="rounded-lg border border-dashed border-border bg-accent/20 p-4 text-center">
              <p className="font-medium">附件</p>
              <p className="mt-1 text-xs text-muted-foreground">可选</p>
              <Button variant="outline" size="sm" className="mt-2" onClick={() => setReportOpen(true)}>添加附件</Button>
            </div>
            <div className="flex items-center justify-between">
              <button type="button" className="text-sm text-primary hover:underline" onClick={() => setReportOpen(true)}>查看处理记录</button>
              <Button onClick={() => setReportOpen(true)}>提交举报</Button>
            </div>
          </div>
        </Panel>
      </div>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogTitle>举报已受理</DialogTitle>
          <div className="divide-y text-sm">
            <div className="flex justify-between py-2"><span className="text-muted-foreground">举报编号</span><span className="font-medium">RP-0108</span></div>
            <div className="flex justify-between py-2"><span className="text-muted-foreground">作品</span><span>WIG-012 · v1.2</span></div>
            <div className="flex justify-between py-2"><span className="text-muted-foreground">原因</span><span>{reason}</span></div>
            <div className="flex justify-between py-2"><span className="text-muted-foreground">处理状态</span><Badge>已受理</Badge></div>
          </div>
          <p className="text-sm text-muted-foreground">可在处理记录查看进度；举报不自动删除他人作品。</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportOpen(false)}>关闭</Button>
            <Button onClick={() => setReportOpen(false)}>查看处理记录</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
