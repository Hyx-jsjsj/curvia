import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, ErrorAlert } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const CAL_STEPS = [
  { n: 1, title: "确认设备身份", desc: "记录实际型号、ID 和固件", state: "done" },
  { n: 2, title: "确认装夹与安全空间", desc: "检查实体基底固定与归零空间", state: "current" },
  { n: 3, title: "回零与坐标标定", desc: "按设备权限执行", state: "todo" },
  { n: 4, title: "路径测试与复核", desc: "不出料测试后再次预检", state: "todo" },
];

export default function DevicesPage() {
  const { devices } = useApp();
  const [authFail, setAuthFail] = useState(false);
  const [active, setActive] = useState("dev-p2s");

  const localMeta: Record<string, { method: string; action: string }> = {
    "dev-p2s": { method: "局域网", action: "查看连接" },
    "dev-arm": { method: "USB / 串口", action: "查看接口" },
    "dev-custom": { method: "手动设置", action: "配置" },
  };

  const rows = devices.map((d) => {
    const meta = localMeta[d.id] ?? { method: "手动设置", action: "配置" };
    const isP2S = d.id === "dev-p2s";
    const status = isP2S
      ? (authFail ? "认证失败" : "身份已核对")
      : d.id === "dev-arm" ? "未连接" : "离线模板";
    const tone = isP2S
      ? (authFail ? ("destructive" as const) : ("success" as const))
      : d.id === "dev-arm" ? ("secondary" as const) : ("outline" as const);
    return {
      id: d.id,
      name: d.name,
      method: meta.method,
      fid: d.firmware,
      status,
      tone,
      action: authFail && isP2S ? "重试鉴权" : meta.action,
    };
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="设备识别、连接与校准"
        subtitle="先核对真实设备身份，再确认当前基底和装夹坐标；离线模板与真实连接分开。"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.info("原型演示：手动添加设备")}>手动添加</Button>
            <Button onClick={() => toast.success("已搜索局域网与 USB / 串口（示例）")}>搜索设备</Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="发现的设备">
            <div className="grid grid-cols-[1.2fr_1fr_1.2fr_0.8fr_0.8fr] gap-3 border-b border-border px-2 py-2 text-xs font-medium text-muted-foreground">
              <span>设备</span><span>识别方式</span><span>设备 ID / 固件</span><span>状态</span><span>操作</span>
            </div>
            <div className="divide-y">
              {rows.map((d) => (
                <div key={d.id} onClick={() => setActive(d.id)}
                  className={cn("grid grid-cols-[1.2fr_1fr_1.2fr_0.8fr_0.8fr] gap-3 items-center py-3 px-2", active === d.id && "rounded-lg bg-accent/20")}>
                  <span className="text-sm font-medium">{d.name}</span>
                  <span className="text-sm text-muted-foreground">{d.method}</span>
                  <span className="text-sm text-muted-foreground">{d.fid}</span>
                  <span><Badge variant={d.tone}>{d.status}</Badge></span>
                  <button type="button"
                    className="text-left text-primary hover:underline"
                    onClick={() => {
                      if (d.id === "dev-p2s") {
                        if (authFail) { setAuthFail(false); toast.success("鉴权通过（示例）"); }
                        else { setAuthFail(true); toast.info("鉴权未通过（示例）"); }
                      } else {
                        toast.info("查看连接详情（示例）");
                      }
                    }}>
                    {d.action}
                  </button>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="设备与工序匹配">
            <div className="divide-y text-sm">
              <InfoRow label="离线目标" value="P2S · CFG-v04" />
              <InfoRow label="当前基底" value="J-01 曲面工装" />
              <InfoRow label="喷嘴规格" value="0.4 mm · 待核对实物" />
              <InfoRow label="工作范围" value="读取后比对离线配置" />
            </div>
          </Panel>
        </div>

        <Panel title="装夹与坐标校准">
          <ol className="space-y-4">
            {CAL_STEPS.map((s) => (
              <li key={s.n} className="flex items-start gap-3">
                <span className={cn(
                  "flex size-6 items-center justify-center rounded-full text-xs",
                  s.state === "done" && "bg-success/10 text-success",
                  s.state === "current" && "bg-primary text-primary-foreground",
                  s.state === "todo" && "bg-secondary text-muted-foreground",
                )}>{s.state === "done" ? "✓" : s.n}</span>
                <div>
                  <p className="text-sm font-medium">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          {authFail ? (
            <ErrorAlert className="mt-4" title="连接认证失败" desc="重新确认设备授权后再试。" />
          ) : (
            <div className="mt-4 rounded-lg bg-warning/10 p-3 text-xs text-warning">
              装夹变化需要重新校准：确认夹具、运动范围和基底固定状态后继续。
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <Button variant="outline" className="text-destructive">断开连接</Button>
            <Button onClick={() => toast.success("校准流程已启动（示例）")}>开始校准</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
