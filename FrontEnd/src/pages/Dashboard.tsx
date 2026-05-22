import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FolderKanban, LineChart as LineIcon, Sparkles, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  deleteProject,
  fetchDashboardStats,
  fetchInsights,
  fetchProjects,
  logout,
  type DashboardStats,
  type InsightRow,
  type Project,
} from "@/lib/api";
import {
  dashboardSection,
  kpiHover,
  kpiTap,
  modalBackdrop,
  modalContent,
} from "@/lib/motion";
import { useT } from "@/providers/LanguageProvider";

const pageVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.03 },
  },
};

const sectionChild = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 360, damping: 28 },
  },
};

export function Dashboard() {
  const navigate = useNavigate();
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const [insights, setInsights] = useState<InsightRow[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [i, p, s] = await Promise.all([fetchInsights(40), fetchProjects(), fetchDashboardStats()]);
        if (!cancelled) {
          setInsights(i);
          setProjects(p);
          setStats(s);
        }
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const last = insights[0];
  const chartData = [...insights].reverse().map((row, idx) => ({
    name: `#${idx + 1}`,
    score: row.score,
    label: `${row.category} · ${row.location}`,
  }));

  async function onDeleteProject() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteProject(pendingDelete.id);
      const [p, s] = await Promise.all([fetchProjects(), fetchDashboardStats()]);
      setProjects(p);
      setStats(s);
      setPendingDelete(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <motion.div className="mx-auto max-w-6xl space-y-8" variants={pageVariants} initial="hidden" animate="show">
      <motion.div
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        variants={sectionChild}
      >
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-blue-300/80">
            {ar ? "\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629" : "Overview"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white md:text-4xl">
            {ar ? "\u0645\u0631\u0643\u0632 \u0627\u0644\u062a\u062d\u0643\u0645" : "Mission control"}
          </h1>
          <p className="mt-2 max-w-xl text-zinc-400">
            {ar
              ? "\u0645\u0624\u0634\u0631\u0627\u062a \u0627\u0644\u0623\u062f\u0627\u0621 \u0645\u0646 \u0622\u062e\u0631 \u0627\u0644\u062a\u062d\u0644\u064a\u0644\u0627\u062a \u0627\u0644\u0630\u0643\u064a\u0629 \u0648\u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639 \u0627\u0644\u0645\u062d\u0641\u0648\u0638\u0629. \u0634\u063a\u0651\u0644 \u0627\u0644\u0645\u0639\u0627\u0644\u062c \u0644\u0625\u0636\u0627\u0641\u0629 \u062a\u062d\u0644\u064a\u0644 \u062c\u062f\u064a\u062f."
              : "KPIs from your latest AI analyses and saved projects. Run the wizard anytime to add another snapshot."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" asChild>
            <Link to="/projects">{ar ? "\u0645\u0634\u0627\u0631\u064a\u0639\u064a" : "My projects"}</Link>
          </Button>
          <Button asChild>
            <Link to="/wizard">{ar ? "\u062a\u062d\u0644\u064a\u0644 \u062c\u062f\u064a\u062f" : "New analysis"}</Link>
          </Button>
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            {ar ? "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c" : "Log out"}
          </Button>
        </div>
      </motion.div>

      {error && (
        <motion.div variants={sectionChild}>
          <Card className="border-red-500/30 bg-red-950/30">
            <CardHeader>
              <CardTitle className="text-red-200">
                {ar ? "\u062a\u0639\u0630\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u062e\u0627\u062f\u0645" : "Could not reach API"}
              </CardTitle>
              <CardDescription className="text-red-200/80">{error}</CardDescription>
            </CardHeader>
          </Card>
        </motion.div>
      )}

      <motion.div className="grid gap-4 md:grid-cols-3" variants={sectionChild}>
        <motion.div whileHover={kpiHover} whileTap={kpiTap} className="rounded-xl">
          <Card className="overflow-hidden border-white/10 transition-[box-shadow] duration-300 hover:border-blue-500/25 hover:shadow-[0_0_32px_-12px_rgba(59,130,246,0.35)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{ar ? "\u0622\u062e\u0631 \u062f\u0631\u062c\u0629 \u0641\u0631\u0635\u0629" : "Latest business score"}</CardDescription>
              <Sparkles className="h-4 w-4 text-purple-300" />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-white">{stats?.lastInsight?.score ?? last?.score ?? "?"}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {(stats?.lastInsight || last)
                  ? `${(stats?.lastInsight?.category ?? last?.category) || "?"} · ${(stats?.lastInsight?.location ?? last?.location) || "?"}`
                  : ar
                    ? "\u0634\u063a\u0651\u0644 \u0627\u0644\u0645\u0639\u0627\u0644\u062c \u0644\u0625\u0646\u0634\u0627\u0621 \u062a\u062d\u0644\u064a\u0644"
                    : "Run the wizard to generate insight"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={kpiHover} whileTap={kpiTap} className="rounded-xl">
          <Card className="border-white/10 transition-[box-shadow] duration-300 hover:border-blue-500/25 hover:shadow-[0_0_32px_-12px_rgba(59,130,246,0.35)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{ar ? "\u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639" : "Projects"}</CardDescription>
              <FolderKanban className="h-4 w-4 text-blue-300" />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-white">{stats?.projectsCount ?? projects.length}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {ar ? "\u0645\u062a\u0627\u0628\u0639\u0629 \u0639\u0628\u0631 \u0645\u0633\u0627\u062d\u0629 \u0627\u0644\u0639\u0645\u0644" : "Tracked on your workspace"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={kpiHover} whileTap={kpiTap} className="rounded-xl">
          <Card className="border-white/10 transition-[box-shadow] duration-300 hover:border-blue-500/25 hover:shadow-[0_0_32px_-12px_rgba(59,130,246,0.35)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{ar ? "\u0627\u0644\u062a\u062d\u0644\u064a\u0644\u0627\u062a \u0627\u0644\u0645\u062e\u0632\u0646\u0629" : "Analyses stored"}</CardDescription>
              <LineIcon className="h-4 w-4 text-orange-300" />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-white">{stats?.insightsCount ?? insights.length}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {ar ? "\u0645\u062d\u0641\u0648\u0638\u0629 \u0641\u064a SQLite \u0639\u0628\u0631 API" : "Saved to SQLite via API"}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div
        variants={dashboardSection}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
      >
        <Card className="border-white/10 transition-[box-shadow] duration-300 hover:border-white/15">
          <CardHeader>
            <CardTitle>{ar ? "\u0633\u062c\u0644 \u0627\u0644\u062f\u0631\u062c\u0627\u062a" : "Score history"}</CardTitle>
            <CardDescription>
              {ar
                ? "\u0622\u062e\u0631 \u0639\u0645\u0644\u064a\u0627\u062a \u0627\u0644\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0645\u062d\u0641\u0648\u0638\u0629"
                : "Recent runs from /api/business/analyze (persisted as ai_insights)"}
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-zinc-500">
                {ar ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0628\u064a\u0627\u0646\u0627\u062a \u0628\u0639\u062f" : "No data yet - start with the wizard."}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#71717a" fontSize={12} />
                  <Tooltip
                    contentStyle={{ background: "#09090b", border: "1px solid #27272a", borderRadius: "8px" }}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.label as string}
                  />
                  <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div className="grid gap-4 md:grid-cols-2" variants={sectionChild}>
        <Card className="border-white/10">
          <CardHeader>
            <CardTitle>{ar ? "\u0623\u062d\u062f\u062b \u0631\u0624\u0649 \u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a" : "Recent AI insights"}</CardTitle>
            <CardDescription>{ar ? "\u0623\u062d\u062f\u062b \u0645\u062e\u0631\u062c\u0627\u062a Gemini" : "Latest structured Gemini output"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.slice(0, 5).map((row, i) => (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 5) * 0.05, type: "spring", stiffness: 400, damping: 32 }}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-white">
                    {row.category} · {row.location}
                  </p>
                  <Badge variant="secondary">{row.score}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{row.payload?.ai?.marketOpportunity || "?"}</p>
                {row.payload?.ai?.estimatedMonthlyProfit != null && (
                  <p className="mt-1 text-xs text-zinc-600">
                    {ar ? "\u0631\u0628\u062d \u0634\u0647\u0631\u064a \u062a\u0642\u062f\u064a\u0631\u064a:" : "Est. monthly profit:"} {row.payload.ai.estimatedMonthlyProfit}
                  </p>
                )}
                <Separator className="mt-3" />
              </motion.div>
            ))}
            {insights.length === 0 && (
              <p className="text-sm text-zinc-500">{ar ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0631\u0624\u0649 \u0628\u0639\u062f" : "No insights yet."}</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-white/10">
          <CardHeader>
            <CardTitle>{ar ? "\u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639" : "Projects"}</CardTitle>
            <CardDescription>{ar ? "\u0645\u0646 \u0648\u0627\u062c\u0647\u0629 API \u0644\u0644\u0645\u0634\u0627\u0631\u064a\u0639" : "From GET /api/projects"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {projects.slice(0, 6).map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 5) * 0.05, type: "spring", stiffness: 400, damping: 32 }}
                layout
              >
                <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-3 py-2 transition-colors hover:border-white/15 hover:bg-white/10">
                  <Link to={`/project/${p.id}`} className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{p.name}</p>
                    <p className="truncate text-xs text-zinc-500">
                      {p.category || "?"} · {p.location || "?"}
                    </p>
                  </Link>
                  <div className="ml-3 flex items-center gap-2">
                    <Badge variant="outline">{p.status}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => setPendingDelete(p)} aria-label="Delete project">
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
            {projects.length === 0 && (
              <p className="text-sm text-zinc-500">{ar ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0645\u0634\u0627\u0631\u064a\u0639 \u0628\u0639\u062f" : "No projects yet."}</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <AnimatePresence mode="wait">
        {pendingDelete ? (
          <motion.div
            key="delete-project-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            variants={modalBackdrop}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={() => !deleting && setPendingDelete(null)}
          >
            <motion.div
              className="w-full max-w-md rounded-2xl border border-red-400/30 bg-zinc-950 p-5 shadow-2xl"
              variants={modalContent}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-xs uppercase tracking-widest text-red-300">{ar ? "\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u062d\u0630\u0641" : "Delete confirmation"}</p>
              <h3 className="mt-2 text-xl font-semibold text-white">
                {ar ? "\u062d\u0630\u0641 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0646\u0647\u0627\u0626\u064a\u0627\u061f" : "Permanently delete project?"}
              </h3>
              <p className="mt-2 text-sm text-zinc-400">
                {ar
                  ? `\u0633\u064a\u062a\u0645 \u062d\u0630\u0641 "${pendingDelete.name}" \u0648\u0643\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0645\u0631\u0628\u0648\u0637\u0629 \u0628\u0647.`
                  : `This deletes "${pendingDelete.name}" and all related project data.`}
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setPendingDelete(null)} disabled={deleting}>
                  {ar ? "\u0625\u0644\u063a\u0627\u0621" : "Cancel"}
                </Button>
                <Button type="button" onClick={() => void onDeleteProject()} disabled={deleting} className="bg-red-600 hover:bg-red-700">
                  {deleting ? (ar ? "\u062c\u0627\u0631\u064a \u0627\u0644\u062d\u0630\u0641..." : "Deleting...") : (ar ? "\u062d\u0630\u0641 \u0646\u0647\u0627\u0626\u064a" : "Delete forever")}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
