import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Panel, PageHeader, InfoRow, SuccessAlert } from "@/components/ui/page";
import { Image } from "@/components/ui/image";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/context/useApp";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { IOrder } from "@/data/types";
import { toast } from "sonner";

const fmt = (n: number) => `¥${Number(n || 0).toFixed(2)}`;

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, current, submitOrder } = useApp();
  const [stage, setStage] = useState<"auth" | "success" | "expired" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<IOrder | null>(null);

  const total = cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.count || 1), 0);
  const empty = cart.length === 0;

  const confirmPay = async () => {
    if (empty) return;
    setSubmitting(true);
    try {
      const order = await submitOrder({
        items: cart,
        projectName: current.name,
        subject: current.subject,
        headCircumference: current.headCircumference,
        material: current.material,
        slice: current.slice,
        version: current.version,
        image: current.modelImage,
        eta: current.eta,
        amount: total,
      });
      setCreated(order);
      setStage("success");
    } catch {
      toast.error("下单失败，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        crumb="我的项目 / 蓝色短发 · 遮眼刘海"
        title="云端报价与购物袋"
        subtitle="核对逐件清单、工艺审核和交付内容。"
        actions={<Button variant="outline" onClick={() => navigate("/community")}>继续选购</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="项目清单">
            <div className="flex items-center gap-3">
              <Image src={current.modelImage} alt={current.name} className="size-14 rounded-lg object-cover" />
              <div>
                <p className="font-medium">{current.name}</p>
                <p className="text-xs text-muted-foreground">{current.subject} · {current.version}</p>
              </div>
            </div>
            {empty ? (
              <p className="mt-4 text-sm text-muted-foreground">购物袋为空，请先从造型或社区加入项目。</p>
            ) : (
              <Table className="mt-4">
                <TableHeader>
                  <TableRow>
                    <TableHead>费用项</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>材料</TableHead>
                    <TableHead>小计</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cart.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell>{l.projectName}</TableCell>
                      <TableCell className="text-muted-foreground">{l.count}</TableCell>
                      <TableCell className="text-muted-foreground">{l.material || "—"}</TableCell>
                      <TableCell>{fmt(Number(l.price || 0) * Number(l.count || 1))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Panel>

          <Panel title="工艺与交付">
            <div className="divide-y text-sm">
              <div className="flex justify-between py-2"><span className="text-muted-foreground">服务方工艺审核</span><Badge variant="success">已确认</Badge></div>
              <InfoRow label="版本与许可" value={`制造 ${current.version} · 当前项目可用`} />
              <InfoRow label="本地设备及校准" value="由服务方执行" />
              <InfoRow label="成品交付" value="零件打印、后处理与装配检查" />
              <InfoRow label="工装去向" value="服务方留存，成品不包含工装" />
            </div>
            <button type="button" className="mt-3 text-sm text-primary hover:underline" onClick={() => navigate("/slice/precheck")}>查看预检摘要</button>
          </Panel>
        </div>

        <Panel title="结账">
          <div className="mt-3 flex items-center justify-between">
            <span className="font-medium">应付总额</span>
            <span className="text-2xl font-semibold">{fmt(total)}</span>
          </div>
          <div className="mt-4 space-y-1.5">
            <span className="text-sm">支付方式</span>
            <Select defaultValue="alipay">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="alipay">支付宝</SelectItem>
                <SelectItem value="wechat">微信支付</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">报价以最新服务方回执为准</p>
          <Button className="mt-4 w-full" disabled={empty || submitting} onClick={() => setStage("auth")}>确认并支付</Button>
          <Button variant="outline" className="mt-2 w-full" onClick={() => setStage("expired")}>报价待重新审核</Button>
          <Button variant="ghost" className="mt-2 w-full" onClick={() => toast.success("报价草稿已保存")}>保存报价草稿</Button>
        </Panel>
      </div>

      {/* 确认支付授权 */}
      <Dialog open={stage === "auth"} onOpenChange={(v) => !v && setStage(null)}>
        <DialogContent>
          <DialogTitle>确认支付</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="项目" value={current.name} strong />
            <InfoRow label="报价版本" value={`${current.version} · 有效`} />
            <InfoRow label="支付方式" value="支付宝" />
            <InfoRow label="本次支付" value={fmt(total)} />
          </div>
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
            <p className="font-medium">等待支付平台回执</p>
            <p className="mt-1 text-muted-foreground">如果支付未完成，可在订单中继续支付。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStage(null)}>取消</Button>
            <Button disabled={submitting} onClick={confirmPay}>{submitting ? "处理中…" : "打开支付平台"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 支付成功回执 */}
      <Dialog open={stage === "success"} onOpenChange={(v) => !v && setStage(null)}>
        <DialogContent>
          <DialogTitle>支付成功</DialogTitle>
          <SuccessAlert title="付款已确认" desc="已收到支付平台回执，可以跟踪云端订单。" />
          <div className="divide-y text-sm">
            <InfoRow label="订单编号" value={created?.id ?? "—"} strong />
            <InfoRow label="已支付" value={fmt(created?.amount ?? total)} />
            <InfoRow label="服务方接单" value="等待回执" />
            <InfoRow label="零件数量" value={`${cart.reduce((s, i) => s + Number(i.count || 1), 0)} 件`} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStage(null)}>返回项目</Button>
            <Button onClick={() => navigate("/orders/progress")}>查看订单进度</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 报价过期待重审 */}
      <Dialog open={stage === "expired"} onOpenChange={(v) => !v && setStage(null)}>
        <DialogContent>
          <DialogTitle>报价待重新审核</DialogTitle>
          <div className="divide-y text-sm">
            <InfoRow label="上一版报价" value="当前方案 · 需复核" strong />
            <InfoRow label="支付状态" value="尚未支付" />
          </div>
          <div className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">暂不可支付</p>
            <p className="mt-1 text-muted-foreground">服务方需确认新的零件清单、工艺与关键风险。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStage(null)}>保存草稿</Button>
            <Button onClick={() => { setStage(null); toast.success("新报价审核已提交（示例）"); }}>提交新报价审核</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
