export type BadgeTone = "default" | "success" | "warning" | "secondary" | "outline" | "destructive";

const META: Record<string, { tone: BadgeTone; label: string }> = {
  submitted: { tone: "warning", label: "已提交" },
  pending: { tone: "warning", label: "待接单" },
  printing: { tone: "warning", label: "打印中" },
  postprocess: { tone: "secondary", label: "后处理" },
  assembling: { tone: "secondary", label: "待装配" },
  done: { tone: "success", label: "已完成" },
};

export const orderStatusMeta = (status: string) =>
  META[status] ?? { tone: "secondary" as BadgeTone, label: status || "未知" };

const PROJECT_META: Record<string, { tone: BadgeTone; label: string }> = {
  plan: { tone: "default", label: "待确认制造方案" },
  draft: { tone: "outline", label: "草稿" },
  pending: { tone: "secondary", label: "待确认造型" },
  printing: { tone: "warning", label: "打印中" },
  assembling: { tone: "secondary", label: "待装配" },
};

export const projectStatusMeta = (status: string) =>
  PROJECT_META[status] ?? { tone: "secondary" as BadgeTone, label: status || "未知" };
