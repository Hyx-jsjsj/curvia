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

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useApp();
  const [email, setEmail] = useState("lin@example.com");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("邮箱或密码不正确");
      return;
    }
    setError("");
    await login(email.split("@")[0] || "林可", email);
    toast.success("登录成功");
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
          <h1 className="text-2xl font-semibold">登录</h1>
          <p className="mt-2 text-sm text-muted-foreground">登录后继续你的造型项目。</p>
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">邮箱或手机号 *</Label>
              <Input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="lin@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password">密码 *</Label>
              <Input
                id="login-password"
                type="password"
                value={password}
                aria-invalid={!!error}
                onChange={(e) => { setPassword(e.target.value); if (error) setError(""); }}
                placeholder="输入账户密码"
              />
            </div>
            {error && (
              <ErrorAlert title={error} desc="检查输入后重试，或使用邮箱验证码登录。" />
            )}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
                保持登录
              </label>
              <button type="button" className="text-sm text-primary hover:underline" onClick={() => toast.info("请联系管理员找回密码")}>
                找回密码
              </button>
            </div>
            <Button type="submit" className="w-full" size="lg">登录</Button>
          </form>
          <div className="mt-5 flex items-center justify-between text-sm">
            <p>
              <span className="text-muted-foreground">还没有账户？</span> <Link to="/register" className="text-primary hover:underline">创建账户</Link>
            </p>
            <button type="button" className="text-primary hover:underline" onClick={() => toast.info("验证码登录（原型演示）")}>使用验证码</button>
          </div>
        </div>
      </div>
    </div>
  );
}
