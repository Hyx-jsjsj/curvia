import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Upload, FileBox } from "lucide-react";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";

export default function ImportModelPage() {
  const navigate = useNavigate();
  const { createProject } = useApp();
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState("");
  const [unitError, setUnitError] = useState(false);
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const pick = () => {
    setOpen(true);
  };

  const confirmImport = async () => {
    if (!unit) {
      setUnitError(true);
      return;
    }
    setSubmitting(true);
    try {
      await createProject({ name: "导入模型 · capsule.obj", source: "本地导入", version: "草稿", status: "draft" });
      setOpen(false);
      setChecked(true);
      toast.success("模型已导入，单位与网格记录在项目中");
    } catch {
      toast.error("创建项目失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="导入已有模型"
        subtitle="使用 STL、OBJ 或 3MF 文件，导入后核对单位、网格与对象。"
        actions={<Button variant="outline" onClick={() => navigate("/model/new")}>取消</Button>}
      />

      <Panel>
        <button
          type="button"
          onClick={pick}
          className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-input bg-accent/20 px-6 py-12 text-center"
        >
          <FileBox className="size-8 text-muted-foreground" />
          <p className="mt-3 font-medium">拖放 STL、OBJ 或 3MF 到这里</p>
          <p className="mt-1 text-xs text-muted-foreground">导入后核对尺寸单位、网格与对象。</p>
          <span className="mt-4 inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-1.5 text-sm">
            <Upload className="size-4" /> 选择本地文件
          </span>
        </button>
      </Panel>

      {checked && (
        <Panel title="校验结果">
          <div className="divide-y text-sm">
            <InfoRow label="文件" value="capsule.obj" />
            <InfoRow label="单位" value={unit} />
            <InfoRow label="网格" value="检测到开口边，已列为待修复" />
            <InfoRow label="对象数量" value="1 个目标模型" />
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => navigate("/model/preview")}>进入模型预览</Button>
            <Button variant="outline" onClick={() => navigate("/model/edit")}>进入三维编辑</Button>
          </div>
        </Panel>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>检查导入的模型</DialogTitle>
          <div className="rounded-lg border border-dashed border-input bg-accent/20 px-4 py-5 text-center">
            <p className="font-medium">capsule.obj</p>
            <p className="mt-1 text-xs text-muted-foreground">OBJ 未声明单位</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => toast.info("重新选择文件")}>更换文件</Button>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm">请选择原文件使用的单位</p>
            <Select value={unit} onValueChange={(v) => { setUnit(v); setUnitError(false); }}>
              <SelectTrigger aria-invalid={unitError} className={unitError ? "border-destructive" : ""}>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mm">毫米 mm</SelectItem>
                <SelectItem value="cm">厘米 cm</SelectItem>
                <SelectItem value="inch">英寸 inch</SelectItem>
              </SelectContent>
            </Select>
            {unitError && <p className="text-xs text-destructive">请先选择单位，确认后再导入。</p>}
          </div>

          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">网格需要处理</p>
            <p className="mt-1 text-muted-foreground">检测到开口边。可先修复网格，或作为只读参考预览。</p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>返回入口</Button>
            <Button variant="outline" onClick={() => { setOpen(false); navigate("/model/preview"); }}>只读预览</Button>
            <Button disabled={submitting} onClick={confirmImport}>{submitting ? "导入中…" : "确认导入"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
