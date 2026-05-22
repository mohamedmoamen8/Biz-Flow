import { Menu, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { fetchMe, type User } from "@/lib/api";
import { useT } from "@/providers/LanguageProvider";
import { LocaleThemeControls } from "@/components/layout/LocaleThemeControls";

function useNav() {
  const { t } = useT();
  return [
    { to: "/dashboard", label: t("nav.dashboard") },
    { to: "/projects", label: t("nav.projects") },
    { to: "/wizard", label: t("nav.wizard") },
    { to: "/chat", label: t("nav.chat") },
  ];
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const nav = useNav();
  return (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-blue-100/85 text-blue-800 shadow-inner dark:bg-white/10 dark:text-white"
                : "text-slate-600 hover:bg-slate-100/85 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100"
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await fetchMe();
        if (!cancelled) setMe(data);
      } catch {
        if (!cancelled) setMe(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r border-slate-200/70 bg-white/70 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/50 lg:flex">
        <Link to="/" className="mb-8 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 glow-blue">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-slate-900 dark:text-white">BIZFLOW</p>
            <p className="text-xs text-slate-500 dark:text-zinc-500">AI Business OS</p>
          </div>
        </Link>
        <LocaleThemeControls />
        <div className="mt-3" />
        <NavItems />
        <div className="mt-auto rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-white/5">
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-zinc-500">Active user</p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">{me?.fullName || "BizFlow User"}</p>
          <p className="truncate text-xs text-slate-600 dark:text-zinc-400">{me?.email || "-"}</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200/70 bg-white/75 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-zinc-950/40 lg:hidden">
          <Link to="/" className="flex items-center gap-2 text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <span className="font-semibold">BIZFLOW</span>
          </Link>
          <div className="flex items-center gap-2">
            <LocaleThemeControls />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="secondary" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="flex flex-col gap-6">
                <NavItems onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <motion.main
          className="flex-1 p-4 md:p-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
