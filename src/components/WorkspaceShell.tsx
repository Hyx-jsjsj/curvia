import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/page";
import { cn } from "@/lib/utils";
import { PanelLeftClose, PanelLeftOpen, ChevronDown } from "lucide-react";

const OBJECT_TREE = [
  { group: "目标设备", items: ["离线配置 · P2S", "B-01 标准平台"] },
  { group: "参考与承载", items: ["H-02 数字头模 · 参考", "J-01 曲面工装"] },
  {
    group: "成品零件 · 30 片",
    items: [
      "H01 左后侧", "H02 左后脑", "H03 后脑左", "H04 后脑右", "H05 右后脑",
      "H06 右后侧", "H07 右侧长刘海", "H08 遮眼刘海外侧", "H09 遮眼刘海内侧", "H10 左侧短刘海",
    ],
  },
  { group: "试片", items: ["T01 弧形发束"] },
];

export interface WorkspaceShellProps {
  tabs: string[];
  activeTab: string;
  onTab: (t: string) => void;
  mode: "智能模式" | "专业模式";
  onMode: (m: "智能模式" | "专业模式") => void;
  treeActive?: string;
  treeExtra?: ReactNode;
  children: ReactNode;
  rightPanel: ReactNode;
  footerNote?: string;
}

/**
 * P10 共享容器：左侧对象树 240px / 中央视窗 / 右侧属性面板，
 * 顶部子页签 + 智能/专业切换 + 底部状态栏。
 */
export function WorkspaceShell({
  tabs,
  activeTab,
  onTab,
  mode,
  onMode,
  treeActive,
  treeExtra,
  children,
  rightPanel,
  footerNote,
}: WorkspaceShellProps) {
  const [treeOpen, setTreeOpen] = useState(true);

  return (
    <div className="flex h-full flex-col">
      {/* 顶部文件栏 */}
      <div className="flex items-center justify-between border-b border-border bg-card px-6 py-2">
        <div className="flex items-center gap-2 text-sm">
          {["文件", "编辑", "视图", "设备", "帮助"].map((m) => (
            <span key={m} className="text-muted-foreground">{m}</span>
          ))}
          <span className="ml-2 font-medium">蓝色短发 · 遮眼刘海</span>
          <span className="rounded bg-secondary px-1.5 text-xs">v03</span>
          <span className="rounded bg-accent px-1.5 text-xs text-accent-foreground">草稿</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">已保存</span>
          <div className="flex rounded-md border border-border p-0.5">
            {(["智能模式", "专业模式"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onMode(m)}
                className={cn(
                  "rounded px-2.5 py-1 text-xs",
                  mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm">设备配置 <ChevronDown className="size-3" /></Button>
        </div>
      </div>

      {/* 子页签 */}
      <div className="flex items-center gap-1 border-b border-border bg-card px-6 py-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTab(t)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm",
              activeTab === t ? "bg-accent/50 font-medium text-accent-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 对象树 */}
        {treeOpen && (
          <aside className="w-48 shrink-0 space-y-4 overflow-y-auto border-r border-border bg-card p-3 xl:w-60">
            <button type="button" onClick={() => setTreeOpen(false)} className="ml-auto text-muted-foreground hover:text-foreground">
              <PanelLeftClose className="size-4" />
            </button>
            {OBJECT_TREE.map((g) => (
              <div key={g.group}>
                <p className="px-1 pb-1 text-xs text-muted-foreground">{g.group}</p>
                <div className="space-y-0.5">
                  {g.items.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm",
                        treeActive === item ? "bg-accent/50 text-accent-foreground" : "text-foreground/80 hover:bg-secondary",
                      )}
                    >
                      <span className="size-2 rounded-sm bg-chart-1" />
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {treeExtra}
          </aside>
        )}

        {!treeOpen && (
          <button type="button" onClick={() => setTreeOpen(true)} className="border-r border-border p-2 text-muted-foreground">
            <PanelLeftOpen className="size-4" />
          </button>
        )}

        {/* 中央视窗 */}
        <div className="flex min-w-0 flex-1 flex-col p-4">
          <div className="min-h-0 flex-1">{children}</div>
        </div>

        {/* 右侧属性面板 */}
        <aside className="w-64 shrink-0 overflow-y-auto border-l border-border bg-card p-4 xl:w-80">
          {rightPanel}
        </aside>
      </div>

      {/* 底部状态栏 */}
      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-1.5 text-xs text-muted-foreground">
        <span>单位 mm · 30 片 · 4 道工序 · 当前版本 v03</span>
        <span>{footerNote ?? "离线目标配置 · 实际设备未连接 · 坐标未校准"}</span>
      </div>
    </div>
  );
}

export function WorkspacePanel({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Panel title={title} action={action} className="border-0 p-0 shadow-none">
      {children}
    </Panel>
  );
}
