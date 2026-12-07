import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Panel, PageHeader, InfoRow } from "@/components/ui/page";
import { useApp } from "@/context/useApp";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const CATEGORIES = ["账户与安全", "通知", "语言与地区", "设备管理", "帮助与反馈"];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { account, logout } = useApp();
  const [cat, setCat] = useState("账户与安全");

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-8">
      <PageHeader
        title="通用设置"
        subtitle="管理账户、通知、语言和默认设备。"
        actions={<Button variant="outline" onClick={() => navigate("/help")}>帮助中心</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Panel title="设置分类">
          <div className="space-y-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={cn(
                  "w-full rounded-md px-3 py-2 text-left text-sm",
                  cat === c ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          {cat === "账户与安全" && (
            <Panel title="账户与安全">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
                  {account?.name.slice(0, 1)}
                </span>
                <div>
                  <p className="font-medium">{account?.name}</p>
                  <p className="text-sm text-muted-foreground">{account?.email}</p>
                </div>
              </div>
              <div className="mt-4 divide-y">
                <InfoRow label="登录方式" value="邮箱 + 密码" />
                <InfoRow label="头型档案" value="2 人 · 仅自己可见" />
                <InfoRow label="资料与隐私" value={<button type="button" className="text-primary hover:underline" onClick={() => toast.info("管理个人数据")}>管理个人数据</button>} />
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={() => toast.info("编辑资料")}>编辑资料</Button>
                <Button variant="outline" onClick={() => navigate("/account")}>切换账户</Button>
                <Button variant="outline" className="text-destructive" onClick={() => { logout(); navigate("/login"); }}>退出登录</Button>
              </div>
            </Panel>
          )}

          <Panel title="通知、语言与默认设备">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-sm">站内通知</span>
                <Select defaultValue="progress"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="progress">项目进度与订单消息</SelectItem><SelectItem value="all">全部消息</SelectItem><SelectItem value="none">仅重要提醒</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">语言</span>
                <Select defaultValue="zh"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="zh">简体中文</SelectItem><SelectItem value="en">English</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">默认目标设备</span>
                <Select defaultValue="per"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="per">按项目选择</SelectItem><SelectItem value="p2s">Bambu Lab P2S</SelectItem><SelectItem value="arm">造·自研机械臂</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm">帮助</span>
                <Select defaultValue="center"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="center">帮助中心</SelectItem><SelectItem value="contact">联系支持</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-accent/30 p-3 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">设备配置生效范围</p>
              <p className="mt-1">默认设备只应用于新项目。正在打印的任务继续使用已冻结快照。</p>
            </div>
            <Button className="mt-4" onClick={() => toast.success("设置已保存")}>保存设置</Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
