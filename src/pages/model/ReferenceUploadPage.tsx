import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Panel, PageHeader } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { asset } from "@/data/mock";
import { toast } from "sonner";

const SIDE_VIEWS = [
  { key: "side", label: "侧面", status: "已上传", img: asset("ref-rem.jpg"), required: false },
  { key: "back", label: "背面", status: "已上传", img: asset("ref-rem.jpg"), required: false },
  { key: "detail", label: "局部细节", status: "可选", img: "", required: false },
];

export default function ReferenceUploadPage() {
  const navigate = useNavigate();
  const { profiles, activeProfileId, current, createProject } = useApp();
  const [name, setName] = useState(current.name);
  const [desc, setDesc] = useState(current.desc);
  const [length, setLength] = useState("短发");
  const [bang, setBang] = useState("遮眼刘海");
  const [bundle, setBundle] = useState("交叉发束");
  const [curl, setCurl] = useState("直顺");
  const [faith, setFaith] = useState("角色还原");
  const [frontMissing, setFrontMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const profile = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];

  const next = async () => {
    if (!name.trim()) {
      toast.error("请填写项目名称");
      return;
    }
    if (frontMissing) {
      toast.error("还需上传一张正面参考图");
      return;
    }
    setSubmitting(true);
    try {
      await createProject({
        name: name.trim(),
        subject: profile?.name ?? "",
        source: current.source,
        version: current.version,
        image: current.modelImage,
        status: "pending",
      });
      navigate("/model/generating");
    } catch {
      toast.error("创建项目失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="上传造型参考"
        subtitle="正面参考图为必填，其他视角可以补充造型细节。"
        actions={<Button variant="outline" onClick={() => toast.success("草稿已保存")}>保存草稿</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Panel
          title="参考图片"
          action={<button type="button" className="text-sm text-primary hover:underline" onClick={() => toast.info("原型演示：从角色库选择")}>从角色库选择</button>}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-card-border p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">正面<span className="text-destructive"> *</span></span>
                {frontMissing ? (
                  <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-xs text-destructive">待上传</span>
                ) : (
                  <span className="rounded bg-success/10 px-1.5 py-0.5 text-xs text-success">已上传</span>
                )}
              </div>
              {frontMissing ? (
                <button
                  type="button"
                  onClick={() => setFrontMissing(false)}
                  className="flex h-48 w-full flex-col items-center justify-center rounded-md border border-dashed border-input bg-accent/20"
                >
                  <p className="font-medium">缺少正面参考图</p>
                  <p className="mt-1 text-xs text-muted-foreground">建议正视镜头并露出完整发型</p>
                  <span className="mt-3 rounded-md border border-border bg-card px-3 py-1.5 text-xs">上传正面图</span>
                </button>
              ) : (
                <div className="relative">
                  <img src={asset("ref-rem.jpg")} alt="正面参考" className="h-48 w-full rounded-md object-contain bg-viewport" />
                  <button type="button" className="absolute right-2 top-2 text-xs text-muted-foreground hover:text-destructive" onClick={() => setFrontMissing(true)}>
                    移除
                  </button>
                </div>
              )}
            </div>
            {SIDE_VIEWS.map((v) => (
              <div key={v.key} className="rounded-lg border border-card-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{v.label}{v.required && <span className="text-destructive"> *</span>}</span>
                  <span className="text-xs text-muted-foreground">{v.status}</span>
                </div>
                {v.img ? (
                  <img src={v.img} alt={v.label} className="h-48 w-full rounded-md object-contain bg-viewport" />
                ) : (
                  <button
                    type="button"
                    onClick={() => toast.info("原型演示：上传头饰、翘发或局部发束细节图")}
                    className="flex h-48 w-full flex-col items-center justify-center rounded-md border border-dashed border-input bg-accent/20"
                  >
                    <p className="font-medium">添加细节图</p>
                    <p className="mt-1 text-xs text-muted-foreground">头饰、翘发或局部发束</p>
                    <span className="mt-3 rounded-md border border-border bg-card px-3 py-1.5 text-xs">上传图片</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="造型要求">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ref-name">项目名称 *</Label>
                <Input id="ref-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ref-desc">造型描述</Label>
                <Textarea id="ref-desc" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>长度</Label>
                  <Select value={length} onValueChange={setLength}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["短发", "中长发", "长发"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>刘海</Label>
                  <Select value={bang} onValueChange={setBang}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["遮眼刘海", "侧分刘海", "齐刘海", "无刘海", "碎刘海"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>发束</Label>
                  <Select value={bundle} onValueChange={setBundle}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["双侧卷束", "马尾", "翘发", "交叉发束"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>卷度</Label>
                  <Select value={curl} onValueChange={setCurl}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["直顺", "微卷", "中等", "大卷"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                {["角色还原", "自然化", "自定义"].map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setFaith(o)}
                    className={`rounded-md border px-3 py-1.5 text-sm ${faith === o ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground"}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          <Panel title="关联头型档案">
            <button
              type="button"
              onClick={() => navigate("/profiles")}
              className="flex w-full items-center gap-3 rounded-lg border border-primary/30 bg-accent/30 p-3 text-left"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {profile.name.slice(0, 1)}
              </span>
              <div>
                <p className="font-medium">{profile.name}</p>
                <p className="text-xs text-muted-foreground">个人尺寸档案 · H-02 v02</p>
              </div>
            </button>
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => navigate("/profiles")}>
              更换头型
            </button>
          </Panel>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-4">
        {frontMissing ? (
          <p className="text-xs text-destructive">还需上传一张正面参考图</p>
        ) : (
          <p className="text-xs text-muted-foreground">已保存 3 张参考图 · 头型档案 H-02 v02</p>
        )}
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/dashboard")}>上一步</Button>
          <Button onClick={next} disabled={frontMissing || submitting}>{submitting ? "创建中…" : "开始 AI 生成"}</Button>
        </div>
      </div>
    </div>
  );
}
