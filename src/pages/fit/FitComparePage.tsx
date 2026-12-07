import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow, Viewport } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { asset } from "@/data/mock";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const MODES = ["并排对比", "叠加", "滑动对比"];

export default function FitComparePage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("并排对比");

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="比较头型适配结果"
        subtitle="对照原作和适配版本，确认外观与贴头内表面。"
        actions={<Button variant="outline" onClick={() => navigate("/fit/adapt")}>返回适配设置</Button>}
      />

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn("rounded-md border px-3 py-1.5 text-sm", mode === m ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">联动相机 ✓</Button>
          <Button variant="outline" size="sm">显示参考头模</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4 md:grid-cols-2">
          <Viewport image={asset("ref-rem.jpg")} label="原作" className="h-[440px]">
            <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">原作 · v1.2</span>
            <span className="absolute bottom-3 left-3 text-xs">原版 · 只读</span>
          </Viewport>
          <Viewport label="适配" className="h-[440px]">
            <ModelViewer src="/three/wig-rem.bin" className="absolute inset-0" color="#99b3dc" />
            <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">适配 · FIT-v02 · 可拖拽旋转</span>
            <span className="absolute bottom-3 left-3 text-xs">适配版本</span>
          </Viewport>
        </div>

        <div className="space-y-6">
          <Panel title="版本与测量">
            <InfoRow label="个人档案" value="H-02 v02" />
            <InfoRow label="原作" value="WIG-012 v1.2" />
            <InfoRow label="候选版本" value="FIT-v02" strong />
            <div className="mt-3 flex gap-2">
              <span className="rounded-md bg-accent px-2 py-1 text-xs text-accent-foreground">刘海已锁定</span>
              <span className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground">外轮廓已锁定</span>
            </div>
            <div className="mt-4 rounded-lg border border-border bg-secondary p-3 text-xs">
              <p className="font-medium text-foreground">贴合热图未计算</p>
              <p className="mt-1 text-muted-foreground">当前没有可用测量结果。请补充头型资料，或复核适配范围。</p>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.info("局部笔刷：选择需调整区域")}>局部笔刷</Button>
              <Button variant="outline" size="sm" onClick={() => toast.info("已撤销")}>撤销</Button>
              <Button variant="outline" size="sm" onClick={() => toast.info("已重做")}>重做</Button>
            </div>
          </Panel>

          <Panel title="版本操作">
            <div className="space-y-2">
              <Button variant="outline" className="w-full" onClick={() => toast.info("历史版本：v01 / 草稿")}>查看历史版本</Button>
              <Button variant="outline" className="w-full" onClick={() => navigate("/fit/adapt")}>重新适配</Button>
              <Button className="w-full" onClick={() => navigate("/plan")}>确认版本并进入制造</Button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
