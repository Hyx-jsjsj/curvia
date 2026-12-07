import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow, Viewport } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { useApp } from "@/context/useApp";

const FALLBACK_BASE = "/three/original.stl";

export default function ModelPreviewPage() {
  const navigate = useNavigate();
  const { modelAssets } = useApp();
  const base = modelAssets.find((a) => a.kind === "base");
  const meshUrl = base?.meshUrl || FALLBACK_BASE;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="预览造型"
        subtitle="在可交互三维视窗中核对基底网格、各视角来源与已确认的适配版本。"
        actions={<Button variant="outline" onClick={() => navigate("/model/edit")}>返回模型来源</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Viewport label="目标假发基底网格" className="h-[520px]">
          <ModelViewer src={meshUrl} className="absolute inset-0" color="#95b4cc" />
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
            {base?.name ?? "曲面基底"} · 可拖拽旋转 / 滚轮缩放
          </span>
        </Viewport>

        <div className="space-y-6">
          <Panel title="模型信息">
            <InfoRow label="名称" value={base?.name ?? "蓝色短发 · 遮眼刘海"} strong />
            <InfoRow label="模型版本" value="v03" />
            <InfoRow label="网格面数" value={base ? `${base.triangles.toLocaleString()} 三角面` : "—"} />
            <InfoRow label="包围尺寸" value={base?.sizeMm || "—"} />
            <InfoRow label="体积" value={base?.volumeCm3 ? `${base.volumeCm3} cm³` : "—"} />
            <InfoRow label="来源" value={base?.source ?? "社区 WIG-012 v1.2"} />
            <InfoRow label="尺寸单位" value="mm" />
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
