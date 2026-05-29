import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Brain, MapPin, Menu, Shield, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AnimatedBusinessShapes } from "@/components/marketing/AnimatedBusinessShapes";
import { BusinessImageSlider } from "@/components/marketing/BusinessImageSlider";
import { LocaleThemeControls } from "@/components/layout/LocaleThemeControls";
import { ModernFooter } from "@/components/marketing/ModernFooter";
import { featureCardHover, fadeUpContainer, fadeUpItem, viewportOnce } from "@/lib/motion";
import { useT } from "@/providers/LanguageProvider";

const features = {
  en: [
    {
      icon: MapPin,
      title: "Location intelligence",
      desc: "Competitor density, ratings, and rent heuristics tuned to your city.",
    },
    {
      icon: Brain,
      title: "Gemini insights",
      desc: "Sentiment, strengths, weaknesses, and a clear go / no-go signal.",
    },
    {
      icon: BarChart3,
      title: "Smart scoring",
      desc: "Weighted score across demand, competition, rent, and reviews.",
    },
    {
      icon: Shield,
      title: "Risk-aware",
      desc: "Transparent sub-scores so first-time founders know what moves the needle.",
    },
  ],
  ar: [
    {
      icon: MapPin,
      title: "\u0630\u0643\u0627\u0621 \u0627\u0644\u0645\u0648\u0642\u0639",
      desc: "\u0643\u062b\u0627\u0641\u0629 \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u064a\u0646 \u0648\u0627\u0644\u062a\u0642\u064a\u064a\u0645\u0627\u062a \u0648\u062a\u0642\u062f\u064a\u0631\u0627\u062a \u0627\u0644\u0625\u064a\u062c\u0627\u0631 \u062d\u0633\u0628 \u0645\u062f\u064a\u0646\u062a\u0643.",
    },
    {
      icon: Brain,
      title: "\u0631\u0624\u0649 Gemini",
      desc: "\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0645\u0634\u0627\u0639\u0631 \u0648\u0646\u0642\u0627\u0637 \u0627\u0644\u0642\u0648\u0629 \u0648\u0627\u0644\u0636\u0639\u0641 \u0645\u0639 \u062a\u0648\u0635\u064a\u0629 \u0648\u0627\u0636\u062d\u0629.",
    },
    {
      icon: BarChart3,
      title: "\u0646\u0638\u0627\u0645 \u062a\u0642\u064a\u064a\u0645 \u0630\u0643\u064a",
      desc: "\u062f\u0631\u062c\u0629 \u0645\u0648\u0632\u0648\u0646\u0629 \u062a\u0634\u0645\u0644 \u0627\u0644\u0637\u0644\u0628 \u0648\u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0629 \u0648\u0627\u0644\u0625\u064a\u062c\u0627\u0631 \u0648\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0627\u062a.",
    },
    {
      icon: Shield,
      title: "\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0645\u062e\u0627\u0637\u0631",
      desc: "\u062a\u0641\u0627\u0635\u064a\u0644 \u0648\u0627\u0636\u062d\u0629 \u0644\u0643\u0644 \u0639\u0646\u0635\u0631 \u064a\u0624\u062b\u0631 \u0639\u0644\u0649 \u0642\u0631\u0627\u0631\u0643.",
    },
  ],
};

export function Landing() {
  const { t, i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const list = ar ? features.ar : features.en;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative overflow-x-hidden">
      <div className="marketing-bg-glow pointer-events-none absolute inset-0" />
      <AnimatedBusinessShapes className="opacity-90" />

      {/* Desktop / tablet: original navbar above the hero */}
      <motion.header
        className="relative z-10 mx-auto hidden max-w-6xl px-3 sm:px-4 md:block md:px-6"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        <div className="flex items-center justify-between gap-2 py-4 sm:py-6">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 glow-blue">
              <Sparkles className="h-[1.15rem] w-[1.15rem] text-white drop-shadow-sm" aria-hidden />
            </div>
            <span className="truncate text-base font-semibold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              BIZFLOW
            </span>
          </Link>

          <nav
            className="flex min-w-0 items-center gap-2 lg:gap-3"
            aria-label={ar ? "\u0627\u0644\u062a\u0646\u0642\u0644 \u0627\u0644\u0631\u0626\u064a\u0633\u064a" : "Primary"}
          >
            <LocaleThemeControls marketing />
            <Button variant="ghost" asChild className="shrink-0">
              <Link to="/login">{ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644" : "Log in"}</Link>
            </Button>
            <Button variant="secondary" asChild className="shrink-0">
              <Link to="/register">{ar ? "\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628" : "Register"}</Link>
            </Button>
            <Button asChild className="shrink-0">
              <Link to="/wizard">
                {ar ? "\u0627\u0628\u062f\u0623 \u0627\u0644\u0645\u0639\u0627\u0644\u062c" : "Start wizard"}
              </Link>
            </Button>
          </nav>
        </div>
      </motion.header>

      <section className="relative z-10 pb-10 sm:pb-12 md:pb-16">
        <div className="relative">
          <BusinessImageSlider
            variant="wide"
            overlay={
              <motion.div
                className="text-center px-1"
                variants={fadeUpContainer}
                initial="hidden"
                animate="show"
              >
              <motion.p
                className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-blue-200/95 drop-shadow-md sm:mb-4 sm:text-sm sm:tracking-[0.2em]"
                variants={fadeUpItem}
              >
                {t("landing.subtitle")}
              </motion.p>
              <motion.h1
                className="mx-auto max-w-4xl text-[1.65rem] font-semibold leading-snug text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)] sm:text-4xl sm:leading-tight md:text-5xl lg:text-6xl"
                variants={fadeUpItem}
              >
                {ar ? (
                  "\u0645\u0633\u062a\u0634\u0627\u0631\u0643 \u0627\u0644\u0630\u0643\u064a \u0644\u0628\u062f\u0627\u064a\u0629 \u0645\u0634\u0631\u0648\u0639\u0643 \u0628\u062b\u0642\u0629"
                ) : (
                  <>
                    Your <span className="text-gradient">futuristic</span> co-pilot for first-time founders
                  </>
                )}
              </motion.h1>
              <motion.p
                className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-100/90 drop-shadow-md sm:mt-6 sm:text-lg md:text-xl"
                variants={fadeUpItem}
              >
                {ar
                  ? "\u062d\u062f\u062f \u0646\u0648\u0639 \u0627\u0644\u0646\u0634\u0627\u0637 \u0648\u0627\u0644\u0645\u0648\u0642\u0639 \u0648\u0627\u062d\u0635\u0644 \u0639\u0644\u0649 \u0631\u0624\u064a\u0629 \u0648\u0627\u0636\u062d\u0629 \u0641\u064a \u062f\u0642\u0627\u0626\u0642."
                  : "Pick a category, drop a location, and get market reality in minutes."}
              </motion.p>
              <motion.div
                className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:mt-10 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4"
                variants={fadeUpItem}
              >
                <Button size="lg" asChild className="glow-blue w-full shadow-lg shadow-blue-900/30 sm:w-auto">
                  <Link to="/wizard">
                    {ar ? "\u062a\u0634\u063a\u064a\u0644 \u0645\u0639\u0627\u0644\u062c \u0627\u0644\u0623\u0639\u0645\u0627\u0644" : "Launch Business Wizard"}{" "}
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  asChild
                  className="w-full border-white/20 bg-white/10 backdrop-blur-md hover:bg-white/15 sm:w-auto"
                >
                  <Link to="/chat">{ar ? "\u0627\u0633\u0623\u0644 \u0627\u0644\u0645\u0633\u0627\u0639\u062f" : "Ask the AI assistant"}</Link>
                </Button>
              </motion.div>
            </motion.div>
          }
          />

          {/* Mobile only: compact bar on top of the hero */}
          <motion.header
            className="pointer-events-none absolute inset-x-0 top-0 z-30 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          >
            <div className="pointer-events-auto mx-auto max-w-6xl px-3">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950/45 px-2 py-2 shadow-lg backdrop-blur-xl">
                <Link
                  to="/"
                  className="flex min-w-0 items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 glow-blue">
                    <Sparkles className="h-4 w-4 text-white" aria-hidden />
                  </div>
                  <span className="truncate text-sm font-semibold tracking-tight text-white">
                    BIZFLOW
                  </span>
                </Link>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                    <SheetTrigger asChild>
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        className="h-9 w-9 shrink-0 rounded-full border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
                        aria-label={ar ? "\u0641\u062a\u062d \u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "Open menu"}
                        aria-expanded={menuOpen}
                      >
                        <Menu className="h-5 w-5" aria-hidden />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side={ar ? "left" : "right"} className="border-white/10 text-white">
                      <p className="pr-10 text-lg font-semibold">BIZFLOW</p>
                      <nav className="mt-6 flex flex-col gap-5" aria-label={ar ? "\u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "Menu"}>
                        <div className="lg:hidden">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                            {t("toggle.language")}
                          </p>
                          <LocaleThemeControls marketing expand />
                        </div>
                        <Separator className="bg-white/10" />
                        <div className="flex flex-col gap-2">
                          <Button variant="outline" asChild className="h-11 w-full justify-center border-white/15 bg-transparent text-white hover:bg-white/10">
                            <Link to="/login" onClick={() => setMenuOpen(false)}>
                              {ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644" : "Log in"}
                            </Link>
                          </Button>
                          <Button variant="secondary" asChild className="h-11 w-full justify-center">
                            <Link to="/register" onClick={() => setMenuOpen(false)}>
                              {ar ? "\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628" : "Register"}
                            </Link>
                          </Button>
                          <Button asChild className="h-11 w-full justify-center">
                            <Link to="/wizard" onClick={() => setMenuOpen(false)}>
                              {ar ? "\u0627\u0628\u062f\u0623 \u0627\u0644\u0645\u0639\u0627\u0644\u062c" : "Start wizard"}
                            </Link>
                          </Button>
                        </div>
                      </nav>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>
            </div>
          </motion.header>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16">
        <motion.div
          className="glass rounded-2xl p-6 text-left md:p-8"
          variants={fadeUpContainer}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          <motion.p className="text-sm uppercase tracking-wide text-blue-300/90" variants={fadeUpItem}>
            {ar ? "\u0628\u064a\u0627\u0646\u0627\u062a \u0633\u0648\u0642 \u062d\u0642\u064a\u0642\u064a\u0629" : "Real market snapshots"}
          </motion.p>
          <motion.h3 className="mt-3 text-2xl font-semibold text-white" variants={fadeUpItem}>
            {ar
              ? "\u0645\u0639\u0631\u0641\u0629 \u0623\u0641\u0636\u0644 \u0645\u0648\u0642\u0639 \u0648\u0641\u0631\u0635\u0629 \u0644\u0645\u0634\u0631\u0648\u0639\u0643"
              : "Find the best location and opportunity for your business"}
          </motion.h3>
          <motion.p className="mt-3 text-sm text-zinc-400" variants={fadeUpItem}>
            {ar
              ? "\u0646\u0639\u0631\u0636 \u0645\u062b\u0627\u0644\u0627\u062a \u0628\u0635\u0631\u064a\u0629 \u0644\u0644\u0623\u0646\u0634\u0637\u0629 \u0627\u0644\u062a\u062c\u0627\u0631\u064a\u0629 \u0627\u0644\u0648\u0627\u0639\u062f\u0629 \u0645\u0639 \u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u064a\u0646 \u0648\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0627\u062a."
              : "Browse premium visual examples for cafe, restaurant, and retail concepts while our AI engine scores opportunity and risk."}
          </motion.p>
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16">
        <motion.div
          className="grid gap-4 md:grid-cols-2"
          variants={fadeUpContainer}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          {list.map((f) => (
            <motion.div key={f.title} variants={fadeUpItem}>
              <motion.div whileHover={featureCardHover} className="h-full rounded-2xl">
                <Card className="h-full border-white/10 bg-zinc-900/50 transition-colors hover:border-white/20">
                  <CardHeader className="flex flex-row items-start gap-4">
                    <div className="rounded-lg border border-white/10 bg-blue-500/10 p-2 text-blue-300">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle>{f.title}</CardTitle>
                      <CardDescription className="mt-1">{f.desc}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <ModernFooter />
    </div>
  );
}
