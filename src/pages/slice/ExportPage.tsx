import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WorkspaceShell, WorkspacePanel } from "@/components/WorkspaceShell";
import { Viewport, InfoRow } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { asset } from "@/data/mock";
import { toast } from "sonner";

const TABS = ["基础参数", "高级曲面", "计算切片", "切片预览", "最终预检", "文件导出"];
const ROUTE: Record<string, string> = {
  基础参数: "/slice/params", 高级曲面: "/slice/params", 计算切片: "/slice/compute",
  切片预览: "/slice/preview", 最终预检: "/slice/precheck", 文件导出: "/slice/export",
};

const FORMATS = [
  { key: "pkg", name: "完整项目包", desc: "模型、绑定、任务、连接、装配、许可与来源", checked: true, disabled: false },
  { key: "json", name: "JSON / CSV", desc: "坐标轨迹与研究数据", checked: true, disabled: false },
  { key: "stl", name: "STL / OBJ / 3MF", desc: "模型、分片及工装几何", checked: false, disabled: false },
  { key: "asm", name: "装配指南与清单", desc: "编号、工序和接口配对", checked: false, disabled: false },
  { key: "gcode", name: "设备专用指令", desc: "待核对真实固件、协议与预检", checked: false, disabled: true },
];

export default function ExportPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"智能模式" | "专业模式">("专业模式");
  const [active, setActive] = useState("文件导出");
  const [open, setOpen] = useState(true);
  const [picked, setPicked] = useState<string[]>(["pkg", "json"]);

  const toggle = (k: string) =>
    setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  return (
    <WorkspaceShell
      tabs={TABS}
      activeTab={active}
      onTab={(t) => { setActive(t); navigate(ROUTE[t]); }}
      mode={mode}
      onMode={setMode}
      rightPanel={<WorkspacePanel title="导出制造文件"><p className="text-xs text-muted-foreground">在弹窗中选择导出内容与版本摘要。</p></WorkspacePanel>}
    >
      <Viewport image={asset("material-closeup.png")} label="导出视窗" className="h-full">
        <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">导出制造文件</span>
      </Viewport>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>导出与版本摘要</DialogTitle>
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="grid grid-cols-[48px_180px_1fr] bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              <span>选择</span><span>类型</span><span>用途 / 条件</span>
            </div>
            {FORMATS.map((f) => (
              <div key={f.key} className="grid grid-cols-[48px_180px_1fr] items-center border-t border-border px-3 py-3 text-sm">
                <Checkbox
                  checked={picked.includes(f.key)}
                  disabled={f.disabled}
                  onCheckedChange={() => toggle(f.key)}
                />
                <span className={f.disabled ? "text-muted-foreground" : "font-medium"}>{f.name}</span>
                <span className="text-muted-foreground">{f.desc}</span>
              </div>
            ))}
          </div>
          <div className="divide-y text-sm">
            <InfoRow label="导出版本" value="PLAN-v03 · CFG-v04 · SL-v06" />
            <InfoRow label="个人数据" value="公开包默认排除" />
            <InfoRow label="安全检查" value="存在未解决风险，当前只导出研究与项目资料" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={() => { setOpen(false); toast.success(`已导出 ${picked.length} 类文件（示例）`); }}>导出所选文件</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkspaceShell>
  );
}
