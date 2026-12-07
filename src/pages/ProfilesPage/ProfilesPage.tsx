import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, Viewport, Input, Label } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/useApp";
import { asset } from "@/data/mock";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const ADD_TABS = ["手动录入尺寸", "导入扫描", "从标准头模试用"];

export default function ProfilesPage() {
  const { profiles, activeProfileId, setActiveProfile } = useApp();
  const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
  const [addOpen, setAddOpen] = useState(false);
  const [addTab, setAddTab] = useState("手动录入尺寸");

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="头型档案"
        subtitle="林可账号可保存多位定制对象的头围、照片与扫描。每个项目关联一个档案版本。"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.info("原型演示：导入扫描模型")}>导入扫描</Button>
            <Button onClick={() => setAddOpen(true)}>新建档案</Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr_320px]">
        <div className="space-y-4">
          <Panel title="个人档案">
            <div className="space-y-2">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveProfile(p.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border p-3 text-left",
                    active.id === p.id ? "border-primary/40 bg-accent/30" : "border-border",
                  )}
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {p.name.slice(0, 1)}
                  </span>
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.scan === "saved" ? "个人 · 扫描头模" : "个人 · 尺寸推定"} · v02
                    </p>
                  </div>
                </button>
              ))}
              <Button variant="outline" className="w-full" onClick={() => setAddOpen(true)}>+ 添加头型档案</Button>
            </div>
          </Panel>

          <Panel title="标准头模">
            <p className="font-medium">标准头模 M</p>
            <p className="mt-1 text-xs text-muted-foreground">仅供临时试配，不可声称个体贴合已验证。</p>
            <Button variant="outline" className="mt-3 w-full" onClick={() => toast.info("已选择标准头模 M 临时试用")}>选择标准头模</Button>
          </Panel>
        </div>

        <Viewport image={asset("head-bald.png")} label="数字头模预览" className="h-[480px]">
          <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">{active.name} · 个人尺寸推定头模</span>
          <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">
            <input type="checkbox" defaultChecked /> 数字头模（参考）
          </span>
        </Viewport>

        <div className="space-y-4">
          <Panel title={`${active.name} · 尺寸档案`}>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1"><span className="text-xs text-muted-foreground">头围</span><input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="520 mm" /></label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">头宽</span><input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="145 mm" /></label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">头长</span><input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="174 mm" /></label>
              <label className="space-y-1"><span className="text-xs text-muted-foreground">单位</span><input className="w-full rounded-md border border-input px-2 py-1.5 text-sm" defaultValue="毫米 mm" /></label>
            </div>
            <div className="mt-4 divide-y text-sm">
              <div className="flex justify-between py-2"><span className="text-muted-foreground">数据来源</span><span>手工测量 · 非扫描</span></div>
              <div className="flex justify-between py-2"><span className="text-muted-foreground">采集日期</span><span>2026-12-02</span></div>
              <div className="flex justify-between py-2"><span className="text-muted-foreground">测量误差</span><span>未记录</span></div>
              <div className="flex justify-between py-2"><span className="text-muted-foreground">发际线 / 标志点</span><span>待补充</span></div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" onClick={() => toast.info("已设为默认头型")}>设为默认</Button>
              <Button onClick={() => toast.success("档案已保存")}>保存档案</Button>
            </div>
          </Panel>
          <Panel>
            <p className="font-medium">个人数据</p>
            <p className="mt-1 text-xs text-muted-foreground">用于当前项目适配。公开分享包默认排除头型扫描和尺寸。</p>
          </Panel>
        </div>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>添加头型档案</DialogTitle>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="add-name">姓名或昵称 *</Label>
              <Input id="add-name" placeholder="输入定制对象昵称" />
            </div>
            <div className="flex gap-2">
              {ADD_TABS.map((t) => (
                <button key={t} type="button" onClick={() => setAddTab(t)}
                  className={cn("rounded-md border px-3 py-1.5 text-sm", addTab === t ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground")}>
                  {t}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5"><span className="text-sm">头围（mm） *</span><Input placeholder="请输入" /></label>
              <label className="space-y-1.5"><span className="text-sm">头宽（mm）</span><Input placeholder="选填" /></label>
              <label className="space-y-1.5"><span className="text-sm">头长（mm）</span><Input placeholder="选填" /></label>
              <div className="space-y-1.5">
                <span className="text-sm">测量来源</span>
                <Select defaultValue="manual">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">手工测量</SelectItem>
                    <SelectItem value="scan">扫描导入</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-lg border border-dashed border-border p-6 text-center">
              <p className="font-medium">头型照片或扫描</p>
              <p className="mt-1 text-xs text-muted-foreground">可先保存尺寸档案</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => toast.info("添加资料（示例）")}>添加资料</Button>
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
              <p className="font-medium">档案可独立管理</p>
              <p className="mt-1 text-muted-foreground">创建后只在当前账户保存，可在项目中切换不同定制对象。</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>取消</Button>
            <Button onClick={() => { setAddOpen(false); toast.success("档案已保存"); }}>保存档案</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
