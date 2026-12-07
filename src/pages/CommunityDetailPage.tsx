import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, Viewport } from "@/components/ui/page";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/context/useApp";
import { Star } from "lucide-react";
import { toast } from "sonner";

export default function CommunityDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { community, favorites, toggleFavorite } = useApp();
  const model = community.find((m) => m.id === id) ?? community[0];
  const [tab, setTab] = useState("成品图");
  const [licenseBlocked, setLicenseBlocked] = useState(true);
  const fav = favorites.some((f) => f.modelId === model.id);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title={model.name}
        subtitle="原创角色造型 · 短刘海与双侧发束"
        actions={<Button variant="outline" onClick={() => navigate("/community")}>返回搜索结果</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Viewport image={model.image} label="作品预览" className="h-[480px]">
            <span className="absolute left-3 top-3 rounded-md border border-border bg-card/90 px-2 py-1 text-xs">作品预览 · {model.version}</span>
          </Viewport>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {["成品图", "过程图", "3D 模型"].map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)}
                  className={cnTab(tab === t)}>{t}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.info("零件清单（示例）")}>查看零件清单</Button>
              <Button variant="outline" size="sm" onClick={() => toast.info("制造与装配资料（示例）")}>制造与装配资料</Button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Panel title="作品信息">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{model.author.slice(0, 1)}</span>
              <div>
                <p className="font-medium">{model.author}</p>
                <button type="button" className="text-xs text-primary hover:underline" onClick={() => navigate("/community/author")}>查看作者主页 →</button>
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              <span className="text-sm">选用版本</span>
              <Select defaultValue="v12">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="v12">v1.2 · 12 月 2 日</SelectItem>
                  <SelectItem value="v11">v1.1 · 11 月 18 日</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="mt-3 divide-y text-sm">
              <InfoRow label="模型 ID" value="WIG-012" />
              <InfoRow label="复杂度" value="多零件 · 4 件" />
              <InfoRow label="制造方式" value="曲面 + 平面" />
              <InfoRow label="设备参考" value="作者配置 · 实物校准需重新确认" />
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => setLicenseBlocked(true)}>使用此模型</Button>
              <Button variant="outline" onClick={() => toggleFavorite(model)}>
                <Star className={cnStar(fav)} /> {fav ? "已收藏" : "收藏"}
              </Button>
            </div>
          </Panel>

          <Panel title="许可与来源">
            <Badge variant="success">个人使用可确认</Badge>
            <p className="mt-2 text-xs text-muted-foreground">保存固定来源和许可快照；适配会生成独立的项目副本。</p>
            <div className="mt-3 flex gap-3 text-sm">
              <button type="button" className="text-primary hover:underline" onClick={() => navigate("/community/license")}>查看许可条款</button>
              <button type="button" className="text-primary hover:underline" onClick={() => navigate("/community/license")}>举报</button>
            </div>
          </Panel>
        </div>
      </div>

      <Dialog open={licenseBlocked} onOpenChange={setLicenseBlocked}>
        <DialogContent>
          <DialogTitle>当前版本许可未知</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="原作与版本" value="WIG-012 · v1.2" strong />
            <InfoRow label="许可来源" value="原条款链接无法核验" />
            <InfoRow label="受影响操作" value="使用此模型、资料下载、衍生发布" />
          </div>
          <div className="rounded-lg border border-border bg-secondary p-3 text-sm">
            <p className="font-medium text-foreground">需要确认权利范围</p>
            <p className="mt-1 text-muted-foreground">联系权利人或选择有明确许可的模型。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => toast.info("已打开作者联系（示例）")}>联系作者</Button>
            <Button onClick={() => { setLicenseBlocked(false); navigate("/community/search"); }}>返回更换模型</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cnTab(active: boolean) {
  return `rounded-md border px-3 py-1.5 text-sm ${active ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground"}`;
}
function cnStar(liked: boolean) {
  return `size-4 ${liked ? "fill-primary text-primary" : ""}`;
}
