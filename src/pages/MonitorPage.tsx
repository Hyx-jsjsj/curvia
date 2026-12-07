import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, Viewport, ErrorAlert } from "@/components/ui/page";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import ModelViewer from "@/components/three/ModelViewer";
import { partMeshUrl } from "@/three/assembly";
import { toast } from "sonner";

const LOGS_ONLINE = [
  { t: "请求已发送", d: "16:58 · 指令版本已冻结", state: "done" },
  { t: "设备已接收", d: "16:59", state: "done" },
  { t: "打印中", d: "17:10 · 进度 46%", state: "current" },
];

const LOGS_OFFLINE = [
  { t: "请求已发送", d: "16:58 · 指令版本已冻结", state: "done" },
  { t: "设备已接收", d: "16:59", state: "done" },
  { t: "连接中断", d: "17:11 · 正在尝试重连", state: "current" },
];

export default function MonitorPage() {
  const navigate = useNavigate();
  const [paused, setPaused] = useState(false);
  const [stopOpen, setStopOpen] = useState(false);
  const [offline, setOffline] = useState(false);

  const logs = offline ? LOGS_OFFLINE : LOGS_ONLINE;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="实时打印监控"
        subtitle="跟踪真实设备回执、当前工序与换夹要求；不展示机器运动动画。"
        actions={
          <>
            <Button variant="outline" onClick={() => setOffline((v) => !v)}>{offline ? "恢复连接" : "模拟断线"}</Button>
            <Button variant="outline" disabled={offline} onClick={() => setPaused((p) => !p)}>{paused ? "继续" : "暂停"}</Button>
            <Button variant="outline" disabled={offline} className="text-destructive" onClick={() => setStopOpen(true)}>停止</Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr_320px]">
        <Panel title="实际设备">
          <div className="flex items-center justify-between">
            <p className="font-medium">Bambu Lab P2S</p>
            <Badge variant={offline ? "destructive" : "success"}>{offline ? "设备失联" : "已连接"}</Badge>
          </div>
          <div className="mt-3 divide-y text-sm">
            <InfoRow label="设备 ID" value="P2S-08C" />
            <InfoRow label="配置" value="CFG-P2S v04" />
            <InfoRow label="标定" value="CAL-v02" />
            <InfoRow label="实体基底" value="J-01 曲面工装" />
            <InfoRow label="任务批次" value="RUN-0108" />
          </div>
          {offline ? (
            <ErrorAlert className="mt-3" title="设备状态未知" desc="暂停、继续与停止须等待设备重新连接及回执。" />
          ) : (
            <div className="mt-3 rounded-lg bg-warning/10 p-3 text-xs text-warning">
              <p className="font-medium">下一次换夹</p>
              <p className="mt-1">H01B 更换装夹后重新校准并复核。</p>
            </div>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel title="当前任务 · H01A">
            <div className="flex items-end justify-between">
              <span className="text-3xl font-semibold">{offline ? "—" : "46%"}</span>
              <Badge variant={offline ? "secondary" : "default"}>{offline ? "等待设备回执" : "打印中"}</Badge>
            </div>
            <Progress value={offline ? 0 : 46} className="mt-3" />
            <p className="mt-2 text-xs text-muted-foreground">
              {offline ? "最后一条有效回执 17:10" : "H01A 左后侧 · 顶段 · 曲面实体切片"}
            </p>
          </Panel>
          <Viewport label="轨迹参考" className="h-64">
            <ModelViewer src={partMeshUrl("H01A")} rotateX className="absolute inset-0" color="#95b4cc" />
            <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">H01A 静态轨迹参考 · 可拖拽旋转</span>
          </Viewport>
        </div>

        <div className="space-y-6">
          <Panel title="实时数据">
            <div className="divide-y text-sm">
              <InfoRow label="喷头温度" value={offline ? "—" : "230 °C"} />
              <InfoRow label="打印速度" value={offline ? "—" : "15 mm/s"} />
              <InfoRow label="当前工序" value={offline ? "状态未知" : "H01A"} />
              <InfoRow label="预计完成" value={offline ? "等待回执" : "17:48"} />
            </div>
          </Panel>
          <Panel title="任务日志">
            <ol className="space-y-4">
              {logs.map((l) => (
                <li key={l.t} className="flex gap-3">
                  <span className={cnDot(l.state)} />
                  <div>
                    <p className="text-sm font-medium">{l.t}</p>
                    <p className="text-xs text-muted-foreground">{l.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate("/orders/progress")}>查看订单</Button>
      </div>

      <Dialog open={stopOpen} onOpenChange={setStopOpen}>
        <DialogContent>
          <DialogTitle>停止当前制造任务？</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="批次" value="RUN-0108" strong />
            <InfoRow label="当前零件" value="H01A 左后侧 · 顶段" />
            <InfoRow label="最后回执" value="17:10 · 46%" />
          </div>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">等待设备回执</p>
            <p className="mt-1 text-muted-foreground">发送停止指令后，收到确认才会把任务标记为已停止。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStopOpen(false)}>返回监控</Button>
            <Button variant="destructive" onClick={() => { setStopOpen(false); toast.success("停止指令已发送，等待回执（示例）"); }}>发送停止指令</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cnDot(state: string) {
  return state === "done"
    ? "mt-1.5 size-2 rounded-full bg-success"
    : state === "current"
      ? "mt-1.5 size-2 rounded-full bg-primary"
      : "mt-1.5 size-2 rounded-full bg-muted-foreground/40";
}
