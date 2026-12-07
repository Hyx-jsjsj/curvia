import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";
import { BRAND, asset } from "@/data/mock";
import { ErrorAlert } from "@/components/ui/page";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useApp();
  const [email, setEmail] = useState("lin@example.com");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [sending, setSending] = useState(false);
  const [codeError, setCodeError] = useState(false);

  const sendCode = () => {
    if (!email) {
      toast.error("请先填写邮箱或手机号");
      return;
    }
    setSending(true);
    toast.success("验证码已发送（示例：123456）");
    window.setTimeout(() => setSending(false), 1200);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error("请先阅读并同意服务条款与隐私说明");
      return;
    }
    if (code !== "123456") {
      setCodeError(true);
      return;
    }
    setCodeError(false);
    await login(email.split("@")[0] || "林可", email);
    toast.success("注册成功，已进入工作台");
    navigate("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-card shadow-lg md:grid-cols-2">
        <div className="flex flex-col bg-accent/40 p-8">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">曲</span>
            <span className="font-semibold">{BRAND}</span>
          </div>
          <img src={asset("model-blue.png")} alt="角色假发造型" className="my-6 mx-auto max-h-72 object-contain" />
          <div className="mt-auto">
            <p className="text-lg font-semibold">从角色参考到曲面制造</p>
            <p className="mt-1 text-sm text-muted-foreground">创建造型、确认制造方案，并跟踪制作进度。</p>
          </div>
        </div>

        <div className="p-8">
          <h1 className="text-2xl font-semibold">创建账户</h1>
          <p className="mt-2 text-sm text-muted-foreground">创建账户后即可保存造型项目和头型档案。</p>
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-email">邮箱或手机号 *</Label>
              <Input id="reg-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="lin@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-code">验证码 *</Label>
              <div className="flex gap-2">
                <Input
                  id="reg-code"
                  value={code}
                  aria-invalid={codeError}
                  onChange={(e) => { setCode(e.target.value); if (codeError) setCodeError(false); }}
                  placeholder="输入6位验证码"
                />
                <Button type="button" variant="outline" onClick={sendCode} disabled={sending}>
                  {sending ? "发送中…" : "发送验证码"}
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-pwd">密码 *</Label>
              <Input id="reg-pwd" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少8个字符" />
            </div>
            {codeError && (
              <ErrorAlert title="验证码错误" desc="请重新输入验证码，或重新获取。" />
            )}
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
              我已阅读并同意《服务条款》和《隐私说明》
            </label>
            <Button type="submit" className="w-full" size="lg">创建账户</Button>
          </form>
          <p className="mt-5 text-sm">
            <span className="text-muted-foreground">已有账户？</span> <Link to="/login" className="text-primary hover:underline">登录</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
