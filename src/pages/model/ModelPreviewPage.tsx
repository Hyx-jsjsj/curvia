import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow, Viewport, ViewControls } from "@/components/ui/page";
import { asset } from "@/data/mock";

export default function ModelPreviewPage() {
  const navigate = useNavigate();
  const [view, setView] = useState("适合窗口");

  const viewImage: Record<string, string> = {
    适合窗口: asset("model-blue.png"),
    正视: asset("model-blue.png"),
    侧视: asset("model-blue.png"),
    俯视: asset("model-blue.png"),
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="预览造型"
        subtitle="核对模型各视角、来源和已确认的适配版本。"
        actions={<Button variant="outline" onClick={() => navigate("/model/edit")}>返回模型来源</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Viewport image={viewImage[view]} label="目标假发模型" className="h-[520px]">
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">已生成造型 · v03</span>
          <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
            <input type="checkbox" defaultChecked /> 目标假发模型
          </span>
          <ViewControls active={view} onSelect={setView} />
        </Viewport>

        <div className="space-y-6">
          <Panel title="模型信息">
            <InfoRow label="名称" value="蓝色短发 · 遮眼刘海" strong />
            <InfoRow label="模型版本" value="v03" />
            <InfoRow label="来源" value="社区 WIG-012 v1.2" />
            <InfoRow label="适配版本" value="H-02 / FIT-v02" />
            <InfoRow label="尺寸单位" value="mm" />
            <div className="mt-3 flex gap-2">
              {["正视", "侧视", "俯视", "全屏"].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => v !== "全屏" && setView(v)}
                  className={`rounded-md border px-3 py-1.5 text-sm ${view === v ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground"}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="下一步">
            <button type="button" className="text-sm text-primary hover:underline" onClick={() => navigate("/fit/compare")}>
              查看适配对比
            </button>
            <div className="mt-4 space-y-2">
              <Button variant="outline" className="w-full" onClick={() => navigate("/model/edit")}>打开三维编辑</Button>
              <Button className="w-full" onClick={() => navigate("/plan")}>确认造型并进入制造</Button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
