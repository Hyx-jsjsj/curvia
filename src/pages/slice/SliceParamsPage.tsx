import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ModelViewer from "@/components/three/ModelViewer";
import { BASE_MESH_URL } from "@/three/assembly";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DEVICES = [
  { key: "p2s", name: "Bambu Lab P2S", desc: "三轴固定姿态 · CFG-P2S v04", tag: "离线配置", tagTone: "default" as const, selected: true },
  { key: "arm", name: "造·自研机械臂", desc: "控制器与姿态能力需核实", tag: "未连接", tagTone: "secondary" as const, selected: false },
  { key: "custom", name: "自定义设备", desc: "添加型号、接口与打印空间", tag: "未建立", tagTone: "outline" as const, selected: false },
];

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

const PAIRS = [
  { label: "喷嘴直径", value: "0.4 mm" },
  { label: "喷头温度", value: "230 °C" },
  { label: "热床温度", value: "35 °C" },
  { label: "冷却风扇", value: "20%" },
  { label: "层高", value: "0.20 mm" },
  { label: "打印速度", value: "15 mm/s" },
];

const ADV_GROUPS = ["材料", "温度", "精度", "速度", "结构", "挤出"];

export default function SliceParamsPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("基础参数");
  const [advanced, setAdvanced] = useState(false);
  const [deviceOpen, setDeviceOpen] = useState(false);
  const [device, setDevice] = useState("p2s");

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={
        <WorkspacePanel title={advanced ? "高级曲面设置" : "基础打印参数"}>
          <div className="mb-3 flex rounded-md border border-border p-0.5">
            {["基础", "高级"].map((v) => (
              <button key={v} type="button" onClick={() => setAdvanced(v === "高级")}
                className={cn("flex-1 rounded px-2 py-1 text-xs", advanced === (v === "高级") ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>{v}</button>
            ))}
          </div>

          {!advanced ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="text-sm">任务</span>
                <Select defaultValue="h01a">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h01a">H01A 左后侧 · 顶段</SelectItem>
                    <SelectItem value="h01b">H01B 左后侧 · 中段</SelectItem>
                    <SelectItem value="h08a">H08A 遮眼刘海外侧 · 顶段</SelectItem>
                    <SelectItem value="t01">T01 弧形发束试片</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">材料</span>
                <Select defaultValue="tpu90">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tpu90">TPU 90A</SelectItem>
                    <SelectItem value="tpu85">TPU 85A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PAIRS.map((p) => (
                  <label key={p.label} className="space-y-1">
                    <span className="text-xs text-muted-foreground">{p.label}</span>
                    <input defaultValue={p.value} className="w-full rounded-md border border-input px-2 py-1.5 text-sm" />
                  </label>
                ))}
              </div>
              <div className="divide-y">
                <InfoRow label="配置来源" value="离线模板 CFG-v04" />
                <InfoRow label="目标设备" value="P2S 候选配置" />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm font-medium">参数分组</p>
              <div className="mb-3 flex rounded-md border border-border p-0.5">
                {["基础", "高级"].map((v) => (
                  <button key={v} type="button" onClick={() => setAdvanced(v === "高级")}
                    className={cn("flex-1 rounded px-2 py-1 text-xs", advanced === (v === "高级") ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>{v}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {ADV_GROUPS.map((g, i) => (
                  <button
                    key={g}
                    type="button"
                    className={cn("rounded-md border px-3 py-1.5 text-sm", i === 0 ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div>
                <p className="mb-2 text-sm font-medium">曲面设置 · H01A</p>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1"><span className="text-xs text-muted-foreground">基底偏移</span>
                    <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="待标定" />
                  </label>
                  <label className="space-y-1"><span className="text-xs text-muted-foreground">曲面层高</span>
                    <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="0.20 mm" />
                  </label>
                  <label className="space-y-1"><span className="text-xs text-muted-foreground">路径间距</span>
                    <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="待确认" />
                  </label>
                  <label className="space-y-1"><span className="text-xs text-muted-foreground">安全距离</span>
                    <input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="待标定" />
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground">曲率适应</span>
                  <Select defaultValue="follow"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="follow">跟随已选区域</SelectItem>
                      <SelectItem value="parallel">平行轨迹</SelectItem>
                      <SelectItem value="contour">轮廓跟随</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground">路径方向</span>
                  <Select defaultValue="bundle"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bundle">沿发束走向</SelectItem>
                      <SelectItem value="parallel">平行</SelectItem>
                      <SelectItem value="contour">轮廓跟随</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground">区域顺序</span>
                  <Select defaultValue="r01"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="r01">R-01 → R-02</SelectItem>
                      <SelectItem value="r02">R-02 → R-01</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground">喷头姿态</span>
                  <Select defaultValue="vertical"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vertical">固定竖直 · 三轴配置</SelectItem>
                      <SelectItem value="arm">机械臂姿态（待实测）</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground">起止点与退让</span>
                  <Select defaultValue="pending"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">待标定</SelectItem>
                      <SelectItem value="edge">边界起收</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-secondary p-3 text-xs">
                <p className="font-medium text-foreground">设备能力约束</p>
                <p className="mt-1 text-muted-foreground">姿态按设备能力开放；翻转 / 重装夹是独立工序与人工确认，不等于设备自动多轴运动。</p>
              </div>
            </div>
          )}

          <div className="mt-3 rounded-lg bg-warning/10 p-3 text-xs text-warning">
            配置需实机复核：示例参数来自当前离线模板；选择不同材料或设备时检查冲突，未知范围显示待标定。
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeviceOpen(true)}>设备配置</Button>
            <Button onClick={() => navigate("/slice/compute")}>保存并应用</Button>
          </div>
        </WorkspacePanel>
      }
    >
      <Viewport label="参数视窗" className="h-full">
        <ModelViewer src={BASE_MESH_URL} className="absolute inset-0" color="#95b4cc" />
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">基础打印参数 · 可拖拽旋转</span>
      </Viewport>

      <Dialog open={deviceOpen} onOpenChange={setDeviceOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>选择目标设备与配置</DialogTitle>
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
            <p className="font-medium">离线配置与设备连接</p>
            <p className="mt-1 text-muted-foreground">可以保存或使用离线配置计算。实际设备身份和坐标在连接阶段单独确认。</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {DEVICES.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setDevice(d.key)}
                className={cn("rounded-lg border p-3 text-left", device === d.key ? "border-primary/50 bg-accent/20" : "border-border")}
              >
                <p className="font-medium">{d.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{d.desc}</p>
                <Badge variant={d.tagTone} className="mt-2">{d.tag}</Badge>
                <span className="mt-3 block">
                  <span className="rounded-md border border-border px-3 py-1.5 text-xs text-primary">{device === d.key ? "已选配置" : "选择配置"}</span>
                </span>
              </button>
            ))}
          </div>
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>喷嘴</TableHead>
                  <TableHead>工作空间</TableHead>
                  <TableHead>切片模式</TableHead>
                  <TableHead>导出</TableHead>
                  <TableHead>固件 / 接口</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>0.4 mm</TableCell>
                  <TableCell>256 × 256 × 256 mm</TableCell>
                  <TableCell>平面 / 曲面候选</TableCell>
                  <TableCell>项目包 / JSON 轨迹</TableCell>
                  <TableCell>待核对真实设备</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <button type="button" className="text-sm text-primary hover:underline" onClick={() => toast.info("原型演示：发现真实设备（P23 连接流程）")}>
            发现真实设备
          </button>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeviceOpen(false)}>取消</Button>
            <Button onClick={() => setDeviceOpen(false)}>应用离线目标配置</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
