import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import ModelViewer from "@/components/three/ModelViewer";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";

const TABS = ["导入基底", "区域标记", "设备配置", "计算表面路径", "最终预检"];
const FALLBACK_TRIAL = "/three/T01.stl";

export default function ExperimentPage() {
  const navigate = useNavigate();
  const { modelAssets } = useApp();
  const trial = modelAssets.find((a) => a.kind === "trial");
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("计算表面路径");

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={setActive}
      mode={mode}
      onMode={setMode}
      treeActive="R-01 打印区域"
      footerNote="离线目标配置 · 实际设备未连接 · 坐标未校准"
      rightPanel={
        <WorkspacePanel title="独立曲面实验">
          <p className="text-xs font-medium text-muted-foreground">实验输入</p>
          <div className="mt-2 divide-y text-sm">
            <InfoRow label="实体基底" value={trial?.name ?? "S-01 · 单片已有发片"} />
            <InfoRow label="区域" value="R-01" />
            <InfoRow label="任务类型" value="曲面表面发丝路径" />
            <InfoRow label="网格面数" value={trial ? `${trial.triangles.toLocaleString()} 三角面` : "—"} />
            <InfoRow label="包围尺寸" value={trial?.sizeMm ?? "—"} />
            <InfoRow label="设备配置" value="P2S 喷头 · 安装方式待确认" />
            <InfoRow label="批次" value="EXP-0102" />
          </div>

          <p className="mt-4 text-xs font-medium text-muted-foreground">编辑区域</p>

          <p className="mt-4 text-xs font-medium text-muted-foreground">预检与输出</p>
          <div className="mt-2 rounded-lg border border-border bg-secondary p-3 text-sm">
            <p className="font-medium text-foreground">设备接口未核验</p>
            <p className="mt-1 text-muted-foreground">当前可预览轨迹、修正区域并导出研究数据。</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => toast.info("区域检查（示例）")}>区域检查</Button>
            <Button variant="outline" size="sm" onClick={() => toast.info("路径检查（示例）")}>路径检查</Button>
            <Button variant="outline" size="sm" onClick={() => toast.info("装夹确认（示例）")}>装夹确认</Button>
          </div>
          <Button variant="outline" className="mt-3" onClick={() => toast.info("研究数据已导出（示例）")}>导出 JSON / CSV</Button>
          <Button className="mt-3 w-full" onClick={() => navigate("/slice/precheck")}>打开实验预检</Button>
        </WorkspacePanel>
      }
    >
      <Viewport label="实验视窗" className="h-full">
        <ModelViewer src={trial?.meshUrl || FALLBACK_TRIAL} className="absolute inset-0" color="#c9a06a" />
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">已有发片 · 区域 R-01 · 路径预览</span>
        <span className="absolute left-1/3 top-1/2 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">S-01 已有发片</span>
        <span className="absolute right-1/4 top-1/3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">R-01 打印区域</span>
      </Viewport>
    </WorkspaceShell>
  );
}
