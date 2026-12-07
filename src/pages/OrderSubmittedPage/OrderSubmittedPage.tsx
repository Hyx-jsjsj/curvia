import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/useApp";
import { InfoRow, SuccessAlert } from "@/components/ui/page";

export default function OrderSubmittedPage() {
  const navigate = useNavigate();
  const { order } = useApp();

  return (
    <div className="flex min-h-full items-center justify-center p-8">
      <div className="w-full max-w-lg rounded-2xl border border-card-border bg-card shadow-lg">
        <div className="border-b border-border px-6 py-4">
          <h1 className="text-lg font-semibold">支付成功</h1>
        </div>
        <div className="space-y-4 px-6 py-6">
          <SuccessAlert
            title="付款已确认"
            desc="已收到支付平台回执，可以跟踪云端订单。"
          />
          <div className="divide-y text-sm">
            <InfoRow label="订单编号" value={order.id} strong />
            <InfoRow label="已支付" value={`¥${order.amount.toFixed(2)}`} />
            <InfoRow label="服务方接单" value="等待回执" />
            <InfoRow label="零件数量" value="30 片 + T01 试片" />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
          <Button variant="outline" onClick={() => navigate("/dashboard")}>返回项目</Button>
          <Button onClick={() => navigate("/orders/progress")}>查看订单进度</Button>
        </div>
      </div>
    </div>
  );
}
