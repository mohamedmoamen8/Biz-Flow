import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Calendar,
  FolderKanban,
  ListChecks,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteProject, fetchProjectOverview, type ProjectOverview } from "@/lib/api";
import { useT } from "@/providers/LanguageProvider";

const PIE_DONE = "#22c55e";
const PIE_OPEN = "#3b82f6";
const BAR_FILL = "#a855f7";

export function Projects() {
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const [rows, setRows] = useState<ProjectOverview[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProjectOverview | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await fetchProjectOverview();
        if (!cancelled) setRows(data);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, p) => {
        acc.projects += 1;
        acc.insights += p.stats.insightsTotal;
        acc.tasks += p.stats.tasksTotal;
        acc.tasksDone += p.stats.tasksDone;
        acc.resources += p.stats.resourcesTotal;
        acc.financialSum += p.stats.financialAmountTotal;
        return acc;
      },
      { projects: 0, insights: 0, tasks: 0, tasksDone: 0, resources: 0, financialSum: 0 }
    );
  }, [rows]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setBusyDelete(true);
    setError(null);
    try {
      await deleteProject(pendingDelete.id);
      setRows((prev) => prev.filter((p) => p.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyDelete(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-widest text-blue-300/80">
          {ar ? "\u0645\u0634\u0627\u0631\u064a\u0639\u064a" : "My projects"}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{ar ? "\u0645\u0633\u0627\u062d\u0629 \u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639" : "Projects workspace"}</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          {ar
            ? "\u0625\u062d\u0635\u0627\u0626\u064a\u0627\u062a \u0645\u0628\u0627\u0634\u0631\u0629 \u0645\u0646 \u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a (SQLite) \u0644\u0643\u0644 \u0645\u0634\u0631\u0648\u0639."
            : "Live aggregates from your database: tasks, resources, financial rows, and AI insight scores per project."}
        </p>
      </div>

      {error ? (
        <Card className="border-red-500/30 bg-red-950/20">
          <CardContent className="pt-6 text-sm text-red-200">{error}</CardContent>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryTile
          icon={<FolderKanban className="h-5 w-5" />}
          label={ar ? "\u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639" : "Projects"}
          value={String(totals.projects)}
          tone="blue"
        />
        <SummaryTile
          icon={<Sparkles className="h-5 w-5" />}
          label={ar ? "\u0627\u0644\u062a\u062d\u0644\u064a\u0644\u0627\u062a" : "Insights"}
          value={String(totals.insights)}
          tone="violet"
        />
        <SummaryTile
          icon={<ListChecks className="h-5 w-5" />}
          label={ar ? "\u0627\u0644\u0645\u0647\u0627\u0645" : "Tasks"}
          value={`${totals.tasksDone}/${totals.tasks}`}
          tone="emerald"
        />
        <SummaryTile
          icon={<BookOpen className="h-5 w-5" />}
          label={ar ? "\u0627\u0644\u0645\u0648\u0627\u0631\u062f" : "Resources"}
          value={String(totals.resources)}
          tone="amber"
        />
        <SummaryTile
          icon={<Wallet className="h-5 w-5" />}
          label={ar ? "\u0645\u062c\u0645\u0648\u0639 \u0627\u0644\u0633\u062c\u0644\u0627\u062a \u0627\u0644\u0645\u0627\u0644\u064a\u0629" : "Financial (sum)"}
          value={formatMoney(totals.financialSum)}
          tone="rose"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((p) => (
          <Card key={p.id} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FolderKanban className="h-4 w-4 text-blue-400" />
                    {p.name}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {(p.category || "?") + " · " + (p.location || "?")}
                  </CardDescription>
                </div>
                <Badge variant="outline">{p.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <StatMini
                  icon={<Sparkles className="h-4 w-4" />}
                  label={ar ? "\u062a\u062d\u0644\u064a\u0644\u0627\u062a" : "Insights"}
                  value={String(p.stats.insightsTotal)}
                  tone="violet"
                />
                <StatMini
                  icon={<ListChecks className="h-4 w-4" />}
                  label={ar ? "\u0645\u0647\u0627\u0645" : "Tasks"}
                  value={`${p.stats.tasksDone}/${p.stats.tasksTotal}`}
                  tone="emerald"
                />
                <StatMini
                  icon={<BookOpen className="h-4 w-4" />}
                  label={ar ? "\u0645\u0648\u0627\u0631\u062f" : "Resources"}
                  value={String(p.stats.resourcesTotal)}
                  tone="amber"
                />
                <StatMini
                  icon={<Wallet className="h-4 w-4" />}
                  label={ar ? "\u0645\u062c\u0645\u0648\u0639 \u0645\u0627\u0644\u064a" : "Money sum"}
                  value={formatMoney(p.stats.financialAmountTotal)}
                  tone="rose"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-zinc-950/40 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                    <BarChart3 className="h-3.5 w-3.5" />
                    {ar ? "\u0627\u0644\u0645\u0647\u0627\u0645 (\u0645\u0646\u062c\u0632 \u0645\u0642\u0627\u0628\u0644 \u0645\u0639\u0644\u0642)" : "Tasks (done vs open)"}
                  </p>
                  {p.stats.tasksTotal > 0 ? (
                    <div className="h-[120px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: ar ? "\u0645\u0646\u062c\u0632" : "Done", value: p.stats.tasksDone },
                              { name: ar ? "\u0645\u0639\u0644\u0642" : "Open", value: p.stats.tasksOpen },
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={28}
                            outerRadius={48}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            <Cell fill={PIE_DONE} />
                            <Cell fill={PIE_OPEN} />
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              background: "#09090b",
                              border: "1px solid #27272a",
                              borderRadius: "8px",
                              fontSize: "12px",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="py-6 text-center text-xs text-zinc-500">
                      {ar ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0645\u0647\u0627\u0645" : "No tasks yet"}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-zinc-950/40 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                    <Wallet className="h-3.5 w-3.5" />
                    {ar ? "\u0627\u0644\u0633\u062c\u0644\u0627\u062a \u062d\u0633\u0628 \u0627\u0644\u0646\u0648\u0639" : "Financial by type"}
                  </p>
                  {p.stats.financialByType.length > 0 ? (
                    <div className="h-[120px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={p.stats.financialByType.slice(0, 6).map((r) => ({
                            name: r.type.length > 12 ? `${r.type.slice(0, 10)}…` : r.type,
                            total: r.total,
                          }))}
                          margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                          <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#a1a1aa" }} interval={0} height={36} />
                          <YAxis tick={{ fontSize: 9, fill: "#71717a" }} width={36} />
                          <Tooltip
                            contentStyle={{
                              background: "#09090b",
                              border: "1px solid #27272a",
                              borderRadius: "8px",
                              fontSize: "12px",
                            }}
                            formatter={(v) => [formatMoney(Number(v ?? 0)), ar ? "\u0627\u0644\u0645\u0628\u0644\u063a" : "Amount"]}
                          />
                          <Bar dataKey="total" fill={BAR_FILL} radius={[4, 4, 0, 0]} maxBarSize={28} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="py-6 text-center text-xs text-zinc-500">
                      {ar ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0633\u062c\u0644\u0627\u062a" : "No financial records"}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Target className="h-3.5 w-3.5 text-violet-400" />
                  {ar ? "\u0627\u0644\u0645\u062a\u0648\u0633\u0637" : "Avg"}:{" "}
                  <strong className="text-zinc-200">{p.stats.avgInsightScore ?? "—"}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <BarChart3 className="h-3.5 w-3.5 text-blue-400" />
                  {ar ? "\u0627\u0644\u0623\u062f\u0646\u0649\u2013\u0627\u0644\u0623\u0642\u0635\u0649" : "Min–max"}:{" "}
                  <strong className="text-zinc-200">
                    {p.stats.minInsightScore ?? "—"} – {p.stats.maxInsightScore ?? "—"}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-amber-400" />
                  {ar ? "\u0623\u0648\u0644 \u062a\u062d\u0644\u064a\u0644" : "First insight"}:{" "}
                  <strong className="text-zinc-200">
                    {p.stats.firstInsightAt ? String(p.stats.firstInsightAt).slice(0, 10) : "—"}
                  </strong>
                </span>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-zinc-400">
                    <TrendingUp className="h-3.5 w-3.5 text-cyan-400" />
                    {ar ? "\u0627\u062a\u062c\u0627\u0647 \u062f\u0631\u062c\u0629 \u0627\u0644\u0641\u0631\u0635\u0629" : "Score trend"}
                  </p>
                  {p.stats.avgInsightScore != null ? (
                    <span className="text-xs text-zinc-500">
                      {ar ? "\u0645\u062a\u0648\u0633\u0637" : "Avg"} {p.stats.avgInsightScore}
                    </span>
                  ) : null}
                </div>
                {p.stats.scoreSeries.length > 0 ? (
                  <div className="mt-2 h-[88px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={p.stats.scoreSeries} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                        <defs>
                          <linearGradient id={`scoreGrad-${p.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.55} />
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <YAxis domain={[0, 100]} width={28} tick={{ fontSize: 10, fill: "#71717a" }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            background: "#09090b",
                            border: "1px solid #27272a",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                          labelFormatter={(_, payload) =>
                            payload?.[0]?.payload?.created_at
                              ? String(payload[0].payload.created_at).slice(0, 16)
                              : ""
                          }
                          formatter={(value) => [`${value ?? ""}`, ar ? "\u062f\u0631\u062c\u0629" : "Score"]}
                        />
                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill={`url(#scoreGrad-${p.id})`}
                          dot={{ r: 2, fill: "#93c5fd" }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-zinc-500">
                    {ar
                      ? "\u0644\u0627 \u062a\u0648\u062c\u062f \u0628\u064a\u0627\u0646\u0627\u062a \u062a\u062d\u0644\u064a\u0644 \u0645\u0631\u0628\u0648\u0637\u0629 \u0628\u0639\u062f."
                      : "No linked insights yet — run analysis with this project."}
                  </p>
                )}
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
                <p className="text-zinc-400">{ar ? "\u0622\u062e\u0631 \u0631\u0624\u064a\u0629" : "Latest insight"}</p>
                {p.stats.lastInsight ? (
                  <p className="mt-1 text-white">
                    {p.stats.lastInsight.score} · {p.stats.lastInsight.category} · {p.stats.lastInsight.location}
                  </p>
                ) : (
                  <p className="mt-1 text-zinc-500">{ar ? "\u0644\u0627 \u064a\u0648\u062c\u062f" : "None yet"}</p>
                )}
              </div>
              <div className="flex items-center justify-between">
                <Button asChild variant="secondary">
                  <Link to={`/project/${p.id}`}>{ar ? "\u0641\u062a\u062d" : "Open project"}</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-red-300 hover:bg-red-500/10 hover:text-red-200"
                  onClick={() => setPendingDelete(p)}
                >
                  <Trash2 className="me-1 h-4 w-4" />
                  {ar ? "\u062d\u0630\u0641" : "Delete"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {pendingDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-400/30 bg-zinc-950 p-5 shadow-2xl">
            <p className="text-xs uppercase tracking-widest text-red-300">{ar ? "\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u062d\u0630\u0641" : "Delete confirmation"}</p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              {ar ? "\u062d\u0630\u0641 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0646\u0647\u0627\u0626\u064a\u0627\u061f" : "Permanently delete project?"}
            </h3>
            <p className="mt-2 text-sm text-zinc-400">
              {ar
                ? `\u0633\u064a\u062a\u0645 \u062d\u0630\u0641 "${pendingDelete.name}" \u0645\u0639 \u0627\u0644\u0645\u0647\u0627\u0645 \u0648\u0627\u0644\u0645\u0648\u0627\u0631\u062f \u0648\u0627\u0644\u0633\u062c\u0644\u0627\u062a \u0648\u0627\u0644\u062a\u062d\u0644\u064a\u0644\u0627\u062a \u0627\u0644\u0645\u0631\u0628\u0648\u0637\u0629.`
                : `This will permanently delete "${pendingDelete.name}" with tasks, resources, financial records, and linked insights.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setPendingDelete(null)} disabled={busyDelete}>
                {ar ? "\u0625\u0644\u063a\u0627\u0621" : "Cancel"}
              </Button>
              <Button type="button" onClick={() => void confirmDelete()} disabled={busyDelete} className="bg-red-600 hover:bg-red-700">
                {busyDelete ? (ar ? "\u062c\u0627\u0631\u064a \u0627\u0644\u062d\u0630\u0641..." : "Deleting...") : (ar ? "\u062d\u0630\u0641 \u0646\u0647\u0627\u0626\u064a" : "Delete forever")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function formatMoney(n: number) {
  if (!Number.isFinite(n)) return "0";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

type Tone = "blue" | "violet" | "emerald" | "amber" | "rose";

function toneClass(t: Tone) {
  const m: Record<Tone, string> = {
    blue: "bg-blue-500/15 text-blue-300 ring-blue-500/25",
    violet: "bg-violet-500/15 text-violet-300 ring-violet-500/25",
    emerald: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25",
    amber: "bg-amber-500/15 text-amber-300 ring-amber-500/25",
    rose: "bg-rose-500/15 text-rose-300 ring-rose-500/25",
  };
  return m[t];
}

function SummaryTile({ icon, label, value, tone }: { icon: ReactNode; label: string; value: string; tone: Tone }) {
  return (
    <Card className="overflow-hidden border-white/10">
      <CardContent className="flex items-center gap-3 p-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${toneClass(tone)}`}>{icon}</div>
        <div className="min-w-0">
          <p className="text-xs text-zinc-500">{label}</p>
          <p className="truncate text-xl font-bold tracking-tight text-white">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function StatMini({ icon, label, value, tone }: { icon: ReactNode; label: string; value: string; tone: Tone }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/50 px-2.5 py-2">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${toneClass(tone)}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-zinc-500">{label}</p>
        <p className="truncate text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}
