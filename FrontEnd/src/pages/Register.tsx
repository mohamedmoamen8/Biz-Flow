import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthVisualPanel } from "@/components/marketing/AuthVisualPanel";
import { registerRequest } from "@/lib/api";
import { useT } from "@/providers/LanguageProvider";

const PHONE_RE = /^\+?[1-9]\d{7,14}$/;

export function Register() {
  const navigate = useNavigate();
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitErr, setSubmitErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const labels = {
    title: ar ? "\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628" : "Create account",
    subtitle: ar
      ? "\u0627\u0628\u062f\u0623 \u0627\u0644\u062a\u062e\u0637\u064a\u0637 \u0628\u0631\u0624\u0649 \u0630\u0643\u064a\u0629 \u0645\u062f\u0639\u0648\u0645\u0629 \u0628\u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a."
      : "Start planning with AI-backed market checks.",
    fullName: ar ? "\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644" : "Full name",
    phone: ar ? "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641" : "Phone number",
    email: ar ? "\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a" : "Email",
    password: ar ? "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631" : "Password",
    confirmPassword: ar ? "\u062a\u0623\u0643\u064a\u062f \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631" : "Confirm password",
    back: ar ? "\u0627\u0644\u0639\u0648\u062f\u0629 \u0644\u0644\u0631\u0626\u064a\u0633\u064a\u0629" : "Back to home",
    hasAccount: ar ? "\u0644\u062f\u064a\u0643 \u062d\u0633\u0627\u0628 \u0628\u0627\u0644\u0641\u0639\u0644\u061f" : "Already have an account?",
    signIn: ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644" : "Sign in",
    creating: ar ? "\u062c\u0627\u0631\u064a \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062d\u0633\u0627\u0628..." : "Creating...",
  };

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (fullName.trim().length < 3) {
      e.fullName = ar
        ? "\u0627\u0644\u0627\u0633\u0645 \u064a\u062c\u0628 \u0623\u0646 \u064a\u0643\u0648\u0646 3 \u0623\u062d\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644"
        : "Full name must be at least 3 characters";
    }
    if (!PHONE_RE.test(phoneNumber.trim())) {
      e.phoneNumber = ar
        ? "\u0623\u062f\u062e\u0644 \u0631\u0642\u0645 \u0647\u0627\u062a\u0641 \u0628\u0635\u064a\u063a\u0629 \u062f\u0648\u0644\u064a\u0629 \u0635\u062d\u064a\u062d\u0629"
        : "Enter a valid international phone number";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = ar
        ? "\u0623\u062f\u062e\u0644 \u0628\u0631\u064a\u062f\u0627 \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a\u0627 \u0635\u062d\u064a\u062d\u0627"
        : "Enter a valid email address";
    }
    if (password.length < 8) {
      e.password = ar
        ? "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064a\u062c\u0628 \u0623\u0646 \u062a\u0643\u0648\u0646 8 \u0623\u062d\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644"
        : "Password must be at least 8 characters";
    }
    if (confirmPassword !== password || confirmPassword.length === 0) {
      e.confirmPassword = ar
        ? "\u062a\u0623\u0643\u064a\u062f \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063a\u064a\u0631 \u0645\u062a\u0637\u0627\u0628\u0642"
        : "Password confirmation does not match";
    }
    return e;
  }, [fullName, phoneNumber, email, password, confirmPassword, ar]);

  const isValid = Object.keys(errors).length === 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || loading) return;
    setSubmitErr(null);
    setLoading(true);
    try {
      await registerRequest({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim(),
        password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setSubmitErr((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell px-4 py-6">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <AuthVisualPanel
          title={
            ar
              ? "\u0627\u0628\u0646\u0650 \u0645\u0634\u0631\u0648\u0639\u0643 \u0627\u0644\u0642\u0627\u062f\u0645 \u0628\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0648\u0627\u0636\u062d\u0629"
              : "Build your next venture with confidence"
          }
          subtitle={
            ar
              ? "\u0623\u0646\u0634\u0626 \u062d\u0633\u0627\u0628\u0627 \u0648\u0627\u062d\u0635\u0644 \u0639\u0644\u0649 \u062a\u062d\u0644\u064a\u0644 \u0633\u0648\u0642 \u0633\u0631\u064a\u0639 \u0648\u0645\u0648\u062b\u0648\u0642."
              : "Create your account and get instant AI-guided market analysis."
          }
        />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>{labels.title}</CardTitle>
              <CardDescription>{labels.subtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="fullName">{labels.fullName}</Label>
                  <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-2" required />
                  {fullName.length > 0 && errors.fullName ? <p className="mt-1 text-xs text-red-400">{errors.fullName}</p> : null}
                </div>

                <div>
                  <Label htmlFor="phone">{labels.phone}</Label>
                  <Input id="phone" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+201001234567" className="mt-2" required />
                  {phoneNumber.length > 0 && errors.phoneNumber ? <p className="mt-1 text-xs text-red-400">{errors.phoneNumber}</p> : null}
                </div>

                <div>
                  <Label htmlFor="email">{labels.email}</Label>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2" required />
                  {email.length > 0 && errors.email ? <p className="mt-1 text-xs text-red-400">{errors.email}</p> : null}
                </div>

                <div>
                  <Label htmlFor="password">{labels.password}</Label>
                  <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2" required minLength={8} />
                  {password.length > 0 && errors.password ? <p className="mt-1 text-xs text-red-400">{errors.password}</p> : null}
                </div>

                <div>
                  <Label htmlFor="confirmPassword">{labels.confirmPassword}</Label>
                  <Input id="confirmPassword" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2" required minLength={8} />
                  {confirmPassword.length > 0 && errors.confirmPassword ? <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p> : null}
                </div>

                {submitErr ? <p className="text-sm text-red-400">{submitErr}</p> : null}
                <Button type="submit" className="w-full" disabled={loading || !isValid}>
                  {loading ? labels.creating : labels.title}
                </Button>
              </form>

              <p className="mt-4 text-center text-sm text-zinc-500">
                {labels.hasAccount}{" "}
                <Link to="/login" className="text-blue-400 hover:underline">
                  {labels.signIn}
                </Link>
              </p>
              <p className="mt-2 text-center">
                <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-300">
                  {labels.back}
                </Link>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
