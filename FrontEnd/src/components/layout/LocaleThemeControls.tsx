import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlagAr, FlagEn } from "@/components/icons/flags";
import { cn } from "@/lib/utils";
import { useLanguage, useT } from "@/providers/LanguageProvider";
import { useTheme } from "@/providers/ThemeProvider";

type Props = {
  className?: string;
  /** Stronger contrast on dark marketing hero (e.g. Landing header). */
  marketing?: boolean;
  /** Tighter sizing for dense headers (e.g. mobile top bar). */
  dense?: boolean;
  /** Full-width segmented control (e.g. mobile sheet). */
  expand?: boolean;
};

export function LocaleThemeControls({ className, marketing, dense, expand }: Props) {
  const { t } = useT();
  const { lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const h = dense ? "h-8" : "h-9";
  const minW = dense ? "min-w-[2.75rem]" : "min-w-[3.25rem]";
  const gap = dense ? "gap-1" : "gap-1.5";

  const shell = marketing
    ? cn(
        "border-slate-200/85 bg-white/90 shadow-sm dark:border-white/20 dark:bg-black/35 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
        expand ? "w-full min-w-0" : "min-w-[158px]"
      )
    : cn(
        "border-slate-200/90 bg-white shadow-sm dark:border-white/12 dark:bg-zinc-900/80 dark:shadow-none",
        expand ? "w-full min-w-0" : "min-w-[158px]"
      );

  const pillMarketing =
    "bg-white text-slate-900 shadow-md ring-1 ring-slate-900/10 dark:bg-white dark:text-slate-900 dark:ring-white/25";
  const pillApp = "bg-slate-900 text-white dark:bg-white dark:text-zinc-900";

  const labelActive = marketing
    ? "font-semibold text-slate-900"
    : "font-semibold text-white dark:text-zinc-900";
  const labelInactive = marketing
    ? "font-medium text-slate-500 hover:text-slate-800 dark:text-white/75 dark:hover:text-white"
    : "font-medium text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100";

  const themeBtn = marketing
    ? cn(
        "shrink-0 rounded-full border border-slate-200/90 bg-white/90 text-slate-800 shadow-sm backdrop-blur-md",
        "hover:bg-slate-50 focus-visible:ring-blue-500/40 dark:border-white/20 dark:bg-black/35 dark:text-white dark:hover:bg-black/50 dark:focus-visible:ring-white/30",
        dense ? "h-8 w-8" : "h-9 w-9"
      )
    : undefined;

  return (
    <div
      className={cn(
        expand ? "flex w-full min-w-0 flex-row items-center gap-2" : "flex flex-wrap items-center gap-2",
        className
      )}
    >
      <div
        role="group"
        aria-label={t("toggle.language")}
        dir="ltr"
        className={cn(
          "relative isolate rounded-full border p-1 backdrop-blur-xl",
          expand ? "flex min-w-0 flex-1" : "inline-flex",
          h,
          shell
        )}
      >
        <motion.span
          initial={false}
          animate={{
            left: lang === "en" ? 4 : "calc(50% + 2px)",
          }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className={cn(
            "absolute inset-y-1 w-[calc(50%-6px)] rounded-full",
            marketing ? pillMarketing : pillApp
          )}
        />
        <button
          type="button"
          className={cn(
            "relative z-10 flex flex-1 items-center justify-center rounded-full px-2 outline-none transition-colors",
            "focus-visible:ring-2 focus-visible:ring-blue-500/55 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent dark:focus-visible:ring-blue-400/50",
            minW,
            gap,
            h,
            lang === "en" ? labelActive : labelInactive
          )}
          aria-pressed={lang === "en"}
          aria-label={t("lang.en")}
          title={t("lang.en")}
          onClick={() => setLang("en")}
        >
          <FlagEn className="ring-1 ring-black/15 dark:ring-black/20" />
          <span className="text-xs tabular-nums tracking-wide">EN</span>
        </button>
        <button
          type="button"
          className={cn(
            "relative z-10 flex flex-1 items-center justify-center rounded-full px-2 outline-none transition-colors",
            "focus-visible:ring-2 focus-visible:ring-blue-500/55 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent dark:focus-visible:ring-blue-400/50",
            minW,
            gap,
            h,
            lang === "ar" ? labelActive : labelInactive
          )}
          aria-pressed={lang === "ar"}
          aria-label={t("lang.ar")}
          title={t("lang.ar")}
          onClick={() => setLang("ar")}
        >
          <FlagAr className="ring-1 ring-white/40" />
          <span className="text-xs tabular-nums tracking-wide">AR</span>
        </button>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="icon"
        className={cn(
          "shrink-0 rounded-full",
          dense ? "h-8 w-8" : "h-9 w-9",
          themeBtn
        )}
        onClick={toggleTheme}
        aria-label={theme === "dark" ? t("theme.light") : t("theme.dark")}
        title={t("toggle.theme")}
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
    </div>
  );
}
