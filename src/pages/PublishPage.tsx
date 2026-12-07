import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, Input, Label, Textarea, InfoRow, ErrorAlert } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useApp } from "@/context/useApp";

const STEPS = [
  { title: "模型文件与单位", desc: "STL / OBJ / 3MF", state: "done" },
  { title: "封面与预览", desc: "已上传", state: "done" },
  { title: "造型与制造资料", desc: "已填写", state: "done" },
  { title: "版本、许可与来源", desc: "正在填写", state: "current" },
  { title: "发布前预览", desc: "待完成", state: "todo" },
];

const LICENSE_MAP: Record<string, string> = {
  personal: "许可可确认",
  unknown: "许可待确认",
  choose: "许可待确认",
};

export default function PublishPage() {
  const navigate = useNavigate();
  const { publishModel, account, current } = useApp();
  const [name, setName] = useState(current.name);
  const [version, setVersion] = useState("v1.0");
  const [license, setLicense] = useState("choose");
  const [source, setSource] = useState("WIG-012 v1.2");
  const [desc, setDesc] = useState("独立发束与接口记录。");
  const [agreed, setAgreed] = useState(false);
  const [rejectedOpen, setRejectedOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!name.trim()) {
      toast.error("请填写作品名称");
      return;
    }
    setSubmitting(true);
    try {
      await publishModel({
        name: name.trim(),
        author: account?.name ?? "匿名",
        version,
        license: LICENSE_MAP[license] ?? "许可待确认",
        image: current.modelImage,
        method: "混合制造",
        tags: [],
        source,
        desc,
      });
      toast.success("已提交审核");
      navigate("/community");
    } catch {
      toast.error("提交失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="发布模型"
        subtitle="提交后进入审核，草稿可随时保存。"
        actions={<Button variant="outline" onClick={() => toast.info("版本管理（示例）")}>版本管理</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Panel title="发布步骤">
          <ol className="space-y-4">
            {STEPS.map((s) => (
              <li key={s.title} className="flex items-start gap-3">
                {s.state === "done" ? <CheckCircle2 className="mt-0.5 size-5 text-success" />
                  : s.state === "current" ? <Circle className="mt-0.5 size-5 fill-primary text-primary-foreground" />
                  : <Circle className="mt-0.5 size-5 text-muted-foreground/40" />}
                <div>
                  <p className={cn("text-sm font-medium", s.state === "todo" && "text-muted-foreground")}>{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="版本、许可与来源">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>作品名称 *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>发布版本 *</Label>
              <Input value={version} onChange={(e) => setVersion(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>许可条款</Label>
              <Select value={license} onValueChange={setLicense}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="choose">选择许可</SelectItem>
                  <SelectItem value="personal">个人使用可确认</SelectItem>
                  <SelectItem value="unknown">许可待确认</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>原始模型来源 *</Label>
              <Input value={source} onChange={(e) => setSource(e.target.value)} />
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            <Label>版本说明</Label>
            <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} />
          </div>

          <div className="mt-4 rounded-lg border border-dashed border-border bg-accent/20 p-4 text-center">
            <p className="font-medium">上传授权凭证</p>
            <p className="mt-1 text-xs text-muted-foreground">模型作者许可和角色权利分别填写</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => toast.info("选择凭证文件（示例）")}>选择凭证</Button>
          </div>

          <div className="mt-4 rounded-lg border border-success/20 bg-success/10 p-3 text-sm">
            <p className="font-medium text-success">公开包检查</p>
            <p className="mt-1 text-muted-foreground">个人头型、尺寸及设备凭据均已排除。</p>
          </div>

          <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            我确认拥有上传、展示与衍生所需权利。
          </label>
        </Panel>
      </div>

      <Panel title="草稿与审核记录">
        <div className="divide-y text-sm">
          <InfoRow label="当前草稿" value="WIG-D03" />
          <InfoRow label="上一版本" value="审查中" />
          <div className="flex items-center justify-between py-2">
            <span className="text-muted-foreground">审核退回</span>
            <button type="button" className="text-primary hover:underline" onClick={() => setRejectedOpen(true)}>可查看原因并重提</button>
          </div>
        </div>
      </Panel>

      <div className="flex items-center justify-between rounded-xl border border-card-border bg-card px-4 py-3">
        <p className="text-sm text-muted-foreground">许可与来源尚未确认</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast.success("草稿已保存")}>保存草稿</Button>
          <Button variant="outline" onClick={() => navigate("/community")}>预览公开包</Button>
          <Button disabled={!agreed || submitting} onClick={submit}>{submitting ? "提交中…" : "提交审核"}</Button>
        </div>
      </div>

      <Dialog open={rejectedOpen} onOpenChange={setRejectedOpen}>
        <DialogContent>
          <DialogTitle>审核退回 · 衍生权利待补充</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="草稿" value="WIG-D03" strong />
            <InfoRow label="返修位置" value="版本、许可与来源" />
            <InfoRow label="审核状态" value="退回 · 尚未公开" />
          </div>
          <ErrorAlert title="凭证缺少衍生发布授权" desc="补充模型作者对衍生发布的授权，并核对角色相关权利。" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectedOpen(false)}>保留草稿</Button>
            <Button onClick={() => { setRejectedOpen(false); toast.success("已按退回意见修改并重新提交（示例）"); }}>修改后重新提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
