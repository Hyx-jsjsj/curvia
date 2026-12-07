import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Image as ShadcnImage } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** 图片封装（非白名单外链回退原生 img） */
export const Image = ShadcnImage;
export { Input, Label, Textarea };

/** 普通用户页面的标题区：面包屑 + 标题 + 副标题 + 右侧操作 */
export function PageHeader({
  crumb,
  title,
  subtitle,
  actions,
}: {
  crumb?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        {crumb && <p className="text-xs text-muted-foreground">{crumb}</p>}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

/** 卡片容器 */
export function Panel({
  title,
  desc,
  action,
  children,
  className,
}: {
  title?: string;
  desc?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-card-border bg-card p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          <div>
            {title && <h2 className="font-medium">{title}</h2>}
            {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** 错误/失败提示块：浅红底 + 标题 + 说明，对齐状态稿样式 */
export function ErrorAlert({ title, desc, className }: { title: string; desc?: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3", className)}>
      <p className="text-sm font-medium text-destructive">{title}</p>
      {desc && <p className="mt-0.5 text-sm text-destructive/80">{desc}</p>}
    </div>
  );
}

/** 成功提示块 */
export function SuccessAlert({ title, desc, className }: { title: string; desc?: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-success/30 bg-success/5 px-4 py-3", className)}>
      <p className="text-sm font-medium text-success">{title}</p>
      {desc && <p className="mt-0.5 text-sm text-success/80">{desc}</p>}
    </div>
  );
}

/** 中性提示块：浅暖灰底，用于参考说明、约束与待确认提醒 */
export function InfoAlert({ title, desc, className }: { title: string; desc?: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-border bg-secondary px-4 py-3", className)}>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {desc && <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>}
    </div>
  );
}

/** 键值信息行 */
export function InfoRow({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(strong && "font-medium")}>{value}</span>
    </div>
  );
}

/** 三维视窗占位：用渐变 + 网格底纹 + 居中模型图表达渲染区 */
export function Viewport({
  image,
  label,
  children,
  className,
}: {
  image?: string;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-lg bg-viewport",
        className,
      )}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      {image && (
        <img src={image} alt={label ?? "三维预览"} className="max-h-full max-w-full object-contain" />
      )}
      {children}
    </div>
  );
}

/** 视窗右下角视角切换 */
export function ViewControls({ active, onSelect }: { active: string; onSelect?: (v: string) => void }) {
  const views = ["适合窗口", "正视", "侧视", "俯视"];
  return (
    <div className="absolute bottom-3 right-3 flex gap-1 rounded-lg border border-border bg-card/90 p-1">
      {views.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onSelect?.(v)}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs",
            active === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
