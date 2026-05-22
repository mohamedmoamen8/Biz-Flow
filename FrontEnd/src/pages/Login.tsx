import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthVisualPanel } from "@/components/marketing/AuthVisualPanel";
import { loginRequest } from "@/lib/api";
import { useT } from "@/providers/LanguageProvider";

export function Login() {
  const navigate = useNavigate();
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const copy = {
    title: ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644" : "Sign in",
    subtitle: ar
      ? "\u0627\u0633\u062a\u062e\u062f\u0645 \u062d\u0633\u0627\u0628 BIZFLOW. \u062d\u0633\u0627\u0628 \u062a\u062c\u0631\u064a\u0628\u064a: demo@bizflow.app / demo123"
      : "Use your BIZFLOW account. Demo: demo@bizflow.app / demo123",
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try { await loginRequest(email.trim(), password); navigate("/dashboard", { replace: true }); }
    catch (e) { setErr((e as Error).message); }
    finally { setLoading(false); }
  }

  return (
    <div className="auth-shell px-4 py-6">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <AuthVisualPanel
          title={ar ? "\u0627\u0628\u062f\u0623 \u0628\u0642\u0631\u0627\u0631 \u0623\u0630\u0643\u0649 \u0644\u0645\u0634\u0631\u0648\u0639\u0643" : "Make smarter business decisions"}
          subtitle={
            ar
              ? "\u062d\u0644\u0644 \u0627\u0644\u0645\u0648\u0642\u0639 \u0648\u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0629 \u0648\u0627\u0644\u0627\u062d\u062a\u0645\u0627\u0644\u0627\u062a \u0628\u062a\u062c\u0631\u0628\u0629 \u0628\u0635\u0631\u064a\u0629 \u062d\u062f\u064a\u062b\u0629."
              : "Analyze location, competitors, and market opportunity in one premium workspace."
          }
        />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex items-center">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>{copy.title}</CardTitle>
              <CardDescription>{copy.subtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="email">{ar ? "\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a" : "Email"}</Label>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2" required />
                </div>
                <div>
                  <Label htmlFor="password">{ar ? "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631" : "Password"}</Label>
                  <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2" required />
                </div>
                {err ? <p className="text-sm text-red-400">{err}</p> : null}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading
                    ? ar
                      ? "\u062c\u0627\u0631\u064a \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644..."
                      : "Signing in..."
                    : copy.title}
                </Button>
              </form>
              <p className="mt-4 text-center text-sm text-zinc-500">
                {ar ? "\u0644\u0627 \u062a\u0645\u0644\u0643 \u062d\u0633\u0627\u0628\u0627\u061f" : "No account?"}{" "}
                <Link to="/register" className="text-blue-400 hover:underline">
                  {ar ? "\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628" : "Register"}
                </Link>
              </p>
              <p className="mt-2 text-center">
                <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-300">
                  {ar ? "\u0627\u0644\u0639\u0648\u062f\u0629 \u0644\u0644\u0631\u0626\u064a\u0633\u064a\u0629" : "Back to home"}
                </Link>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
