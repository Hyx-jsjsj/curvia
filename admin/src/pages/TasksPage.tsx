import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import type { AdminRisk, AdminTask } from "@/lib/types";
import { Badge, EmptyState, Panel, Table, TD, TH, TR } from "@/components/ui";

const taskTone = (status: string) => {
  if (status === "已完成" || status === "就绪") return "success";
  if (status === "制造中") return "warning";
  if (status === "预检受阻" || status === "结果过期") return "destructive";
  return "secondary";
};

const riskTone = (verdict: string) => {
  if (verdict.includes("通过")) return "success";
  if (verdict.includes("阻断") || verdict.includes("未验证")) return "destructive";
  if (verdict.includes("调整") || verdict.includes("过期")) return "warning";
  return "secondary";
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<AdminTask[]>([]);
  const [risks, setRisks] = useState<AdminRisk[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([adminApi.tasks(), adminApi.risks()])
      .then(([t, r]) => { if (alive) { setTasks(t); setRisks(r); } })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "加载失败"));
    return () => { alive = false; };
  }, []);

  if (error) return <Panel title="加载失败" className="text-destructive">{error}</Panel>;

  return (
    <div className="space-y-6">
      <Panel title="制造工序" subtitle="当前方案下各分片/试片的制造任务与状态。">
        {tasks.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR><TH>编号</TH><TH>分片</TH><TH>类别</TH><TH>工艺</TH><TH>基底</TH><TH>设备</TH><TH>材料</TH><TH>状态</TH></TR>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <TR key={t.id}>
                  <TD className="font-medium">{t.id}</TD>
                  <TD>{t.part}</TD>
                  <TD className="text-muted-foreground">{t.category}</TD>
                  <TD>{t.method}</TD>
                  <TD className="text-muted-foreground">{t.base}</TD>
                  <TD className="text-muted-foreground">{t.device}</TD>
                  <TD className="text-muted-foreground">{t.material}</TD>
                  <TD><Badge variant={taskTone(t.status)}>{t.status}</Badge></TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <Panel title="风险条目" subtitle="可制造性分析中标记的风险与处置建议。">
        {risks.length === 0 ? <EmptyState /> : (
          <Table>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <TR><TH>分片</TH><TH>检查项</TH><TH>原因</TH><TH>结论</TH><TH>处置</TH></TR>
            </thead>
            <tbody>
              {risks.map((r) => (
                <TR key={r.id}>
                  <TD className="font-medium">{r.part}</TD>
                  <TD>{r.check}</TD>
                  <TD className="text-muted-foreground">{r.reason}</TD>
                  <TD><Badge variant={riskTone(r.verdict)}>{r.verdict}</Badge></TD>
                  <TD className="text-muted-foreground">{r.fix}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
