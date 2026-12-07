import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel, PageHeader } from "@/components/ui/page";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";

export default function NewProfilePage() {
  const navigate = useNavigate();
  const { addProfile } = useApp();
  const [name, setName] = useState("");
  const [source, setSource] = useState("scan");
  const [head, setHead] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("请填写姓名或昵称");
      return;
    }
    setSubmitting(true);
    try {
      await addProfile({
        name: name.trim(),
        source: source === "standard" ? "standard" : "personal",
        headCircumference: head.trim(),
      });
      toast.success("头型档案已保存");
      navigate("/profiles");
    } catch {
      toast.error("保存失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-8">
      <PageHeader title="添加头型档案" subtitle="扫描模型或手工尺寸录入；标准头模仅可临时替代。" />
      <form onSubmit={onSubmit} noValidate>
        <Panel className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="np-name">姓名或昵称 *</Label>
              <Input id="np-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：小禾" />
            </div>
            <div className="space-y-1.5">
              <Label>资料来源</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="scan">扫描头模</SelectItem>
                  <SelectItem value="measure">手工尺寸推定</SelectItem>
                  <SelectItem value="standard">标准头模临时替代</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5"><Label>头围</Label><Input value={head} onChange={(e) => setHead(e.target.value)} placeholder="520 mm" /></div>
            <div className="space-y-1.5"><Label>头宽</Label><Input placeholder="145 mm" /></div>
            <div className="space-y-1.5"><Label>头长</Label><Input placeholder="174 mm" /></div>
          </div>
          <div className="rounded-lg bg-accent/20 p-3 text-xs text-muted-foreground">
            尺寸推定模型不等同真实扫描；公开分享包默认排除个人扫描与尺寸。
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={submitting}>{submitting ? "保存中…" : "保存档案"}</Button>
            <Button type="button" variant="outline" onClick={() => navigate("/profiles")}>取消</Button>
          </div>
        </Panel>
      </form>
    </div>
  );
}
