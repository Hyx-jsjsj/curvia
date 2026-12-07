import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const FAQS = [
  { q: "正面参考图是否必填？", a: "是。正面参考图为必填，侧面、背面可作为造型细节补充。" },
  { q: "生成失败怎么办？", a: "任务会显示失败原因，可使用原资料重试，或返回上传页更换文件。" },
  { q: "付款后多久开始打印？", a: "付款成功后文件提交到云端打印队列，系统分配设备后进入曲面打印。" },
  { q: "如何管理多人头型档案？", a: "在「头型档案」页面为每个定制对象保存头围、头型照片与扫描资料。" },
];

export default function HelpPage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-8">
      <div>
        <h1 className="text-xl font-semibold">帮助中心</h1>
        <p className="mt-1 text-sm text-muted-foreground">上传与打印常见问题。</p>
      </div>
      <div className="space-y-4">
        {FAQS.map((f) => (
          <section key={f.q} className="rounded-xl border border-card-border bg-card p-5">
            <p className="font-medium">{f.q}</p>
            <p className="mt-1 text-sm text-muted-foreground">{f.a}</p>
          </section>
        ))}
      </div>
      <Button variant="outline" onClick={() => navigate(-1)}>返回</Button>
    </div>
  );
}
