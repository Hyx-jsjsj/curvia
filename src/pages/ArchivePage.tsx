import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, Image } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";

export default function ArchivePage() {
  const navigate = useNavigate();
  const { order } = useApp();

  const snapshot = [
    ["项目", "ARC-0108 v01"],
    ["来源与适配", "WIG-012 v1.2 · FIT-v02"],
    ["头型引用", "H-02 v02 · 私有"],
    ["分片与工装", "4 成品零件 · 2 件工装"],
    ["连接 / 装配", "C-v02 / ASM-v02"],
    ["配置 / 标定 / 切片", "CFG-v04 · CAL-v02 · SL-v06"],
    ["许可", "当前项目许可快照已归档"],
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="装配与归档"
        title="项目归档"
        subtitle="保留可追溯的制造与装配记录，后续可以下载或按零件补打。"
        actions={<Button variant="outline" onClick={() => navigate("/assemble")}>查看装配记录</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Panel title="成品">
          <Image src={order.image} alt={order.projectName} className="h-[360px] w-full rounded-lg object-cover" />
          <div className="mt-3 flex items-center justify-between">
            <p className="font-medium">{order.projectName}</p>
            <div className="flex gap-2">
              <Badge variant="success">打印已完成</Badge>
              <Badge variant="secondary">装配已确认</Badge>
            </div>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="归档快照">
            <div className="divide-y text-sm">
              {snapshot.map(([k, v]) => <InfoRow key={k} label={k} value={v} />)}
            </div>
          </Panel>

          <Panel title="复用与分享">
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
              <p className="font-medium">公开包保护</p>
              <p className="mt-1 text-muted-foreground">个人头型、尺寸、设备地址和凭据已排除。</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => toast.success("快照已下载（示例）")}>下载项目包</Button>
              <Button variant="outline" onClick={() => toast.info("模板复用")}>复用模板</Button>
              <Button variant="outline" onClick={() => navigate("/assemble/repair")}>补打零件</Button>
              <Button variant="outline" onClick={() => navigate("/publish")}>创建发布草稿</Button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
