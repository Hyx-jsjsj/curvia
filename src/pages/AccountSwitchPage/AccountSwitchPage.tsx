import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";

const OTHER_ACCOUNT = { name: "岑安", email: "cen@example.com" };

export default function AccountSwitchPage() {
  const navigate = useNavigate();
  const { account, switchAccount, logout, profiles } = useApp();
  const [switchOpen, setSwitchOpen] = useState(false);

  const switchStudio = () => {
    switchAccount({ name: OTHER_ACCOUNT.name, email: OTHER_ACCOUNT.email });
    toast.success("已切换到岑安账户（示例）");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-8">
      <h1 className="text-xl font-semibold">工作台</h1>

      <section className="rounded-xl border border-card-border bg-card p-6">
        <h2 className="text-base font-medium">个人工作区</h2>
        <p className="mt-1 text-sm text-muted-foreground">当前工作区</p>
        <p className="mt-2 font-medium">{account?.name}·个人工作区</p>
        <p className="text-sm text-muted-foreground">{account?.email}</p>
        <p className="mt-2 text-sm text-muted-foreground">切换后显示所选账户的项目、头型档案与订单。</p>
      </section>

      <section className="rounded-xl border border-card-border bg-card p-6">
        <h2 className="text-base font-medium">最近的项目</h2>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">蓝色短发 · 遮眼刘海</span>
            <Badge>打印中</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">银灰短发</span>
            <Badge variant="outline">草稿</Badge>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-card-border bg-card p-6 space-y-4">
        <h2 className="text-base font-medium">切换账户</h2>
        <div className="flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <p className="font-medium">{account?.name}</p>
            <p className="text-sm text-muted-foreground">{account?.email}</p>
          </div>
          <Badge>当前账户</Badge>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <p className="font-medium">{OTHER_ACCOUNT.name}</p>
            <p className="text-sm text-muted-foreground">{OTHER_ACCOUNT.email}</p>
          </div>
          <Button variant="outline" onClick={() => setSwitchOpen(true)}>切换</Button>
        </div>
        <Button variant="outline" className="w-full" onClick={() => toast.info("登录另一个账户")}>登录另一个账户</Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={() => navigate("/profiles")} className="rounded-xl border border-card-border bg-card p-5 text-left">
          <p className="font-medium">头型档案</p>
          <p className="mt-1 text-sm text-muted-foreground">管理{profiles.length}人的档案</p>
        </button>
        <button type="button" onClick={() => navigate("/settings")} className="rounded-xl border border-card-border bg-card p-5 text-left">
          <p className="font-medium">个人资料与安全</p>
          <p className="mt-1 text-sm text-muted-foreground">打开设置</p>
        </button>
      </section>

      <Button
        variant="outline"
        className="w-full text-destructive"
        onClick={() => { logout(); toast.success("已退出当前账户"); navigate("/login"); }}
      >
        退出当前账户
      </Button>

      <Dialog open={switchOpen} onOpenChange={setSwitchOpen}>
        <DialogContent>
          <DialogTitle>切换账户</DialogTitle>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{account?.name?.slice(0, 1)}</span>
                <div>
                  <p className="font-medium">{account?.name}</p>
                  <p className="text-sm text-muted-foreground">{account?.email}</p>
                </div>
              </div>
              <Badge>当前账户</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold">{OTHER_ACCOUNT.name.slice(0, 1)}</span>
                <div>
                  <p className="font-medium">{OTHER_ACCOUNT.name}</p>
                  <p className="text-sm text-muted-foreground">{OTHER_ACCOUNT.email}</p>
                </div>
              </div>
              <Button variant="outline">切换</Button>
            </div>
            <button type="button" className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground hover:text-foreground">
              ＋ 添加其他账户
            </button>
            <p className="text-xs text-muted-foreground">头型档案、项目与订单随登录账户切换。</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSwitchOpen(false)}>取消</Button>
            <Button onClick={() => { setSwitchOpen(false); switchStudio(); }}>确认切换</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
