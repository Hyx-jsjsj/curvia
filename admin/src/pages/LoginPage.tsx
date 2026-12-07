import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Scissors } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@curvia.local");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim());
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-lg border border-card-border bg-card p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Scissors className="size-4" />
          </span>
          <div>
            <h1 className="text-lg font-semibold">曲造 CURVIA</h1>
            <p className="text-xs text-muted-foreground">商户后台登录</p>
          </div>
        </div>

        <label className="mb-1 block text-xs text-muted-foreground">商户邮箱</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          placeholder="admin@curvia.local"
        />

        {error && <p className="mb-3 text-sm text-destructive">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "登录中…" : "进入后台"}
        </Button>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          原型简化鉴权：单一内置商户账号，不保存密码。
        </p>
      </form>
    </div>
  );
}
