import { Suspense, lazy, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  analyzeBusiness,
  createProject,
  fetchCompetitorAnalysis,
  fetchProjects,
  patchInsightProject,
  type AnalyzeResult,
  type CompetitorPoint,
  type Project,
} from "@/lib/api";
import { ResultSection } from "@/components/wizard/ResultSection";
import { BusinessScoreRadial, InsightSignalsBar, SubScoresRadar } from "@/components/wizard/WizardInsightCharts";
import { useT } from "@/providers/LanguageProvider";

const CATEGORIES = [
  { id: "cafe", labelEn: "Cafe / Coffee", labelAr: "\u0643\u0627\u0641\u064a\u0647 / \u0642\u0647\u0648\u0629" },
  { id: "restaurant", labelEn: "Restaurant", labelAr: "\u0645\u0637\u0639\u0645" },
  { id: "gym", labelEn: "Gym / Fitness", labelAr: "\u0646\u0627\u062f\u064a / \u0644\u064a\u0627\u0642\u0629" },
  { id: "retail", labelEn: "Retail", labelAr: "\u062a\u062c\u0632\u0626\u0629" },
  { id: "salon", labelEn: "Salon / Beauty", labelAr: "\u0635\u0627\u0644\u0648\u0646 / \u062a\u062c\u0645\u064a\u0644" },
];

const AnalysisMap = lazy(() => import("@/components/maps/AnalysisMap"));

type SelectedPoint = {
  lat: number;
  lng: number;
  placeId: string | null;
  label: string;
};

export function Wizard() {
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const t = {
    setup: ar ? "\u0625\u0639\u062f\u0627\u062f \u0627\u0644\u0623\u0639\u0645\u0627\u0644" : "Business setup",
    title: ar ? "\u0645\u0639\u0627\u0644\u062c \u0627\u0644\u0633\u0648\u0642 \u0627\u0644\u0630\u0643\u064a" : "AI market wizard",
    subtitle: ar
      ? "\u0623\u0631\u0628\u0639 \u062e\u0637\u0648\u0627\u062a: \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0648\u0646\u060c \u0627\u0644\u062a\u062d\u0644\u064a\u0644\u060c \u0648\u0627\u0644\u062a\u0648\u0635\u064a\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064a\u0629."
      : "Four steps. Competitor signals, Gemini narrative, weighted score.",
    continue: ar ? "\u0645\u062a\u0627\u0628\u0639\u0629" : "Continue",
    back: ar ? "\u0631\u062c\u0648\u0639" : "Back",
    run: ar ? "\u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u062a\u062d\u0644\u064a\u0644" : "Run AI analysis",
    analyzing: ar ? "\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u062d\u0644\u064a\u0644" : "Analyzing",
    complete: ar ? "\u0627\u0643\u062a\u0645\u0644 \u0627\u0644\u062a\u062d\u0644\u064a\u0644" : "Analysis complete",
    startOver: ar ? "\u0627\u0628\u062f\u0623 \u0645\u0646 \u062c\u062f\u064a\u062f" : "Start over",
    step1: ar ? "1 - \u0646\u0648\u0639 \u0627\u0644\u0646\u0634\u0627\u0637" : "1 - Business type",
    step2: ar ? "2 - \u0627\u0644\u0645\u0648\u0642\u0639" : "2 - Location",
    step3: ar ? "3 - \u0627\u0644\u0645\u064a\u0632\u0627\u0646\u064a\u0629" : "3 - Budget",
  };

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("cafe");
  const [location, setLocation] = useState("Nasr City, Cairo");
  const [budget, setBudget] = useState("50000");
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint | null>(null);
  const [competitors, setCompetitors] = useState<CompetitorPoint[]>([]);
  const [insightId, setInsightId] = useState<number | null>(null);
  const [ranWithoutProject, setRanWithoutProject] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [attachProjectId, setAttachProjectId] = useState("");
  const [attachBusy, setAttachBusy] = useState(false);
  const [attachMsg, setAttachMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 4 || !ranWithoutProject) return;
    let cancelled = false;
    void (async () => {
      try {
        const list = await fetchProjects();
        if (!cancelled) setProjects(list);
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [step, ranWithoutProject]);

  async function runAnalysis() {
    setLoading(true);
    setErr(null);
    setAttachMsg(null);
    setCompetitors([]);
    try {
      const b = Number(budget.replace(/,/g, "")) || undefined;
      let projectId: number | undefined;
      const name = projectName.trim();
      if (name) {
        const proj = await createProject({ name, category, location, status: "active" });
        projectId = proj.id;
      }
      const data = await analyzeBusiness({ category, location, budgetMonthly: b, projectId });
      const { insightId: iid, ...analysis } = data;
      if (selectedPoint) {
        const comp = await fetchCompetitorAnalysis({
          businessType: category,
          lat: selectedPoint.lat,
          lng: selectedPoint.lng,
          radius: 3000,
        });
        setCompetitors(comp.competitors);
      }
      setResult(analysis);
      setInsightId(iid);
      setRanWithoutProject(!name);
      setStep(4);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function attachInsightToProject() {
    if (!insightId || !attachProjectId) return;
    setAttachBusy(true);
    setAttachMsg(null);
    try {
      await patchInsightProject(insightId, Number(attachProjectId));
      setAttachMsg(
        ar
          ? "\u062a\u0645 \u0631\u0628\u0637 \u0627\u0644\u062a\u062d\u0644\u064a\u0644 \u0628\u0627\u0644\u0645\u0634\u0631\u0648\u0639."
          : "Linked to project."
      );
      setRanWithoutProject(false);
    } catch (e) {
      setAttachMsg((e as Error).message);
    } finally {
      setAttachBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-widest text-blue-300/80">{t.setup}</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{t.title}</h1>
        <p className="mt-2 text-zinc-400">{t.subtitle}</p>
      </div>

      <div className="flex gap-2">
        {[1, 2, 3, 4].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              if (s < 4 && result) setStep(s);
            }}
            className={`h-2 flex-1 rounded-full transition-colors ${
              step >= s ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-zinc-800"
            }`}
            aria-label={`Step ${s}`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card>
              <CardHeader>
                <CardTitle>{t.step1}</CardTitle>
                <CardDescription>
                  {ar
                    ? "\u0645\u0627 \u0627\u0644\u0646\u0634\u0627\u0637 \u0627\u0644\u0630\u064a \u062a\u0631\u064a\u062f \u0627\u0641\u062a\u062a\u0627\u062d\u0647\u061f"
                    : "What are you planning to open?"}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                      category === c.id
                        ? "border-blue-500/60 bg-blue-500/10 text-white glow-blue"
                        : "border-white/10 bg-white/5 text-zinc-300 hover:border-white/20"
                    }`}
                  >
                    {ar ? c.labelAr : c.labelEn}
                  </button>
                ))}
              </CardContent>
              <div className="flex justify-end px-6 pb-6">
                <Button type="button" onClick={() => setStep(2)}>
                  {t.continue}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card>
              <CardHeader>
                <CardTitle>{t.step2}</CardTitle>
                <CardDescription>
                  {ar
                    ? "\u0627\u0644\u0645\u062f\u064a\u0646\u0629 \u0623\u0648 \u0627\u0644\u062d\u064a \u0644\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0625\u064a\u062c\u0627\u0631 \u0648\u0627\u0644\u0628\u062d\u062b."
                    : "City or neighborhood for rent heuristics and search."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="mb-2 text-xs text-zinc-500">
                    {ar
                      ? "\u0627\u062e\u062a\u0631 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0646 \u0627\u0644\u062e\u0631\u064a\u0637\u0629 \u0623\u0648 \u0627\u0628\u062d\u062b \u0628\u0627\u0644\u0627\u0633\u0645."
                      : "Pick location from map or search with autocomplete."}
                  </p>
                  <Suspense fallback={<div className="h-[320px] animate-pulse rounded-xl border border-white/10 bg-white/5" />}>
                    <AnalysisMap
                      selected={selectedPoint}
                      competitors={[]}
                      searchValue={location}
                      labels={{
                        searchPlaceholder: ar
                          ? "\u0627\u0628\u062d\u062b \u0639\u0646 \u0645\u0648\u0642\u0639..."
                          : "Search location...",
                        selectedLocation: ar
                          ? "\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0645\u062d\u062f\u062f"
                          : "Selected location",
                        rating: ar ? "\u0627\u0644\u062a\u0642\u064a\u064a\u0645" : "Rating",
                        reviews: ar ? "\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0627\u062a" : "Reviews",
                        competitorListTitle: ar
                          ? "\u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0648\u0646 \u0627\u0644\u0645\u0643\u062a\u0634\u0641\u0648\u0646"
                          : "Detected competitors",
                      }}
                      onSearchChange={setLocation}
                      onSelect={(next) => {
                        setSelectedPoint(next);
                        setLocation(next.label);
                      }}
                    />
                  </Suspense>
                </div>
              </CardContent>
              <div className="flex justify-between px-6 pb-6">
                <Button type="button" variant="secondary" onClick={() => setStep(1)}>
                  {t.back}
                </Button>
                <Button type="button" onClick={() => setStep(3)}>
                  {t.continue}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card>
              <CardHeader>
                <CardTitle>{t.step3}</CardTitle>
                <CardDescription>
                  {ar
                    ? "\u0645\u064a\u0632\u0627\u0646\u064a\u0629 \u0634\u0647\u0631\u064a\u0629 \u0644\u062a\u0642\u062f\u064a\u0631 \u0645\u0644\u0627\u0621\u0645\u0629 \u0627\u0644\u0625\u064a\u062c\u0627\u0631."
                    : "Monthly budget anchor for rent affordability scoring."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="proj">
                    {ar
                      ? "\u0627\u0633\u0645 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 (\u0627\u062e\u062a\u064a\u0627\u0631\u064a)"
                      : "Project name (optional)"}
                  </Label>
                  <p className="mt-1 text-xs text-zinc-500">
                    {ar
                      ? "\u064a\u0646\u0634\u0626 \u0645\u0634\u0631\u0648\u0639\u0627 \u0648\u064a\u0631\u0628\u0637 \u0647\u0630\u0627 \u0627\u0644\u062a\u062d\u0644\u064a\u0644 \u0628\u0647."
                      : "Saves a workspace project and links this analysis to it."}
                  </p>
                  <Input
                    id="proj"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder={
                      ar
                        ? "\u0645\u062b\u0627\u0644: \u0643\u0627\u0641\u064a\u0647 \u0645\u062f\u064a\u0646\u0629 \u0646\u0635\u0631"
                        : "e.g. Nasr City Cafe"
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="budget">
                    {ar ? "\u0627\u0644\u0645\u064a\u0632\u0627\u0646\u064a\u0629 \u0627\u0644\u0634\u0647\u0631\u064a\u0629" : "Monthly budget (local currency)"}
                  </Label>
                  <Input id="budget" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} className="mt-2" />
                </div>
              </CardContent>
              <div className="flex justify-between px-6 pb-6">
                <Button type="button" variant="secondary" onClick={() => setStep(2)}>
                  {t.back}
                </Button>
                <Button type="button" onClick={() => void runAnalysis()} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> {t.analyzing}
                    </>
                  ) : (
                    t.run
                  )}
                </Button>
              </div>
              {err ? <p className="px-6 pb-4 text-sm text-red-400">{err}</p> : null}
            </Card>
          </motion.div>
        )}

        {step === 4 && result && (
          <motion.div key="s4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <Card className="border-emerald-500/20">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                    {t.complete}
                  </CardTitle>
                  <CardDescription>
                    {result.category} · {result.location}
                  </CardDescription>
                </div>
                <Badge variant={result.businessScore >= 80 ? "success" : result.businessScore >= 50 ? "warn" : "default"}>
                  {result.recommendationTier}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm text-zinc-400">
                    <span>{ar ? "\u062f\u0631\u062c\u0629 \u0627\u0644\u0641\u0631\u0635\u0629" : "Business score"}</span>
                    <span className="text-white">{result.businessScore} / 100</span>
                  </div>
                  <Progress value={result.businessScore} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Stat label={ar ? "\u0639\u062f\u062f \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u064a\u0646" : "Competitors"} value={String(result.competitors)} />
                  <Stat label={ar ? "\u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u062a\u0642\u064a\u064a\u0645" : "Avg. competitor rating"} value={String(result.averageRating)} />
                  <Stat label={ar ? "\u062f\u0631\u062c\u0629 \u0627\u0644\u0645\u0634\u0627\u0639\u0631" : "Sentiment score"} value={String(result.reviewSentimentScore)} />
                  <Stat label={ar ? "\u062a\u0642\u062f\u064a\u0631 \u0627\u0644\u0625\u064a\u062c\u0627\u0631 / \u0634\u0647\u0631" : "Rent estimate / mo"} value={String(result.rentEstimateMonthly)} />
                  <Stat label={ar ? "\u0631\u0628\u062d \u0634\u0647\u0631\u064a \u062a\u0642\u062f\u064a\u0631\u064a" : "Est. monthly profit"} value={String(result.ai.estimatedMonthlyProfit)} />
                  <Stat label={ar ? "\u0627\u0644\u0645\u062e\u0627\u0637\u0631" : "Risk"} value={result.riskLevel} />
                  <Stat label={ar ? "\u0645\u0635\u062f\u0631 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a" : "Data source"} value={result.placesSource} />
                </div>

                <ResultSection
                  title={ar ? "\u062e\u0631\u064a\u0637\u0629 \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u064a\u0646" : "Competitor map"}
                  accent="blue"
                  className="space-y-3"
                >
                  <Suspense fallback={<div className="h-[320px] animate-pulse rounded-xl border border-white/10 bg-white/5" />}>
                    <AnalysisMap
                      selected={selectedPoint}
                      competitors={competitors}
                      searchValue={location}
                      zoom={15}
                      labels={{
                        searchPlaceholder: ar
                          ? "\u0627\u0628\u062d\u062b \u0639\u0646 \u0645\u0648\u0642\u0639..."
                          : "Search location...",
                        selectedLocation: ar
                          ? "\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0645\u062d\u062f\u062f"
                          : "Selected location",
                        rating: ar ? "\u0627\u0644\u062a\u0642\u064a\u064a\u0645" : "Rating",
                        reviews: ar ? "\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0627\u062a" : "Reviews",
                        competitorListTitle: ar
                          ? "\u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0648\u0646 \u0627\u0644\u0645\u0643\u062a\u0634\u0641\u0648\u0646"
                          : "Detected competitors",
                      }}
                      onSearchChange={setLocation}
                      onSelect={(next) => {
                        setSelectedPoint(next);
                        setLocation(next.label);
                      }}
                    />
                  </Suspense>
                </ResultSection>

                <ResultSection title={ar ? "\u062a\u0648\u0642\u0639 \u0627\u0644\u0631\u0628\u062d\u064a\u0629" : "Profit outlook"} accent="orange">
                  <p className="text-sm leading-relaxed text-zinc-300">{result.ai.profitOutlookSummary}</p>
                </ResultSection>

                <Separator />

                <ResultSection
                  title={
                    ar
                      ? "\u0645\u0642\u0627\u0631\u0646\u0629 \u0627\u0644\u0625\u0634\u0627\u0631\u0627\u062a (\u0639\u062f\u062f \u0627\u0644\u0646\u0642\u0627\u0637 + \u0627\u0644\u0645\u0634\u0627\u0639\u0631)"
                      : "Signal comparison (counts + sentiment)"
                  }
                  accent="slate"
                >
                  <InsightSignalsBar result={result} ar={ar} />
                  <p className="mt-2 text-xs text-zinc-500">
                    {ar
                      ? "\u0627\u0644\u0634\u0631\u0648\u0637 \u0627\u0644\u0623\u0641\u0642\u064a\u0629: \u0639\u062f\u062f \u0646\u0642\u0627\u0637 \u0627\u0644\u0642\u0648\u0629 \u0648\u0627\u0644\u0636\u0639\u0641 \u0645\u0639 \u062f\u0631\u062c\u0629 \u0627\u0644\u0645\u0634\u0627\u0639\u0631 \u0627\u0644\u0639\u0627\u0645\u0629 (0\u2013100)."
                      : "Bars show how many strength vs weakness themes were found, plus overall review sentiment (0–100)."}
                  </p>
                </ResultSection>

                <div className="grid gap-4 md:grid-cols-2">
                  <ResultSection title={ar ? "\u0646\u0642\u0627\u0637 \u0627\u0644\u0642\u0648\u0629" : "Strengths"} accent="emerald">
                    <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-zinc-300">
                      {result.ai.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </ResultSection>
                  <ResultSection title={ar ? "\u0646\u0642\u0627\u0637 \u0636\u0639\u0641 \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u064a\u0646" : "Competitor weaknesses"} accent="violet">
                    <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-zinc-300">
                      {result.ai.weaknesses.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </ResultSection>
                </div>

                <ResultSection title={ar ? "\u0641\u0631\u0635\u0629 \u0627\u0644\u0633\u0648\u0642" : "Market opportunity"} accent="amber">
                  <SubScoresRadar result={result} ar={ar} />
                  <p className="mb-3 text-center text-xs text-zinc-500">
                    {ar
                      ? "\u0645\u062e\u0637\u0637 \u0627\u0644\u0631\u0627\u062f\u0627\u0631: \u0639\u0648\u0627\u0645\u0644 \u0627\u0644\u0633\u0648\u0642 \u0627\u0644\u0641\u0631\u0639\u064a\u0629 (\u0627\u0644\u0637\u0644\u0628\u060c \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0629\u060c \u0645\u0644\u0627\u0621\u0645\u0629 \u0627\u0644\u0625\u064a\u062c\u0627\u0631\u060c \u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0627\u062a)."
                      : "Radar shows the four scoring dimensions behind this analysis: demand, competition, rent fit, and review sentiment."}
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-300">{result.ai.marketOpportunity}</p>
                </ResultSection>

                <ResultSection title={ar ? "\u0627\u0644\u062a\u0648\u0635\u064a\u0629" : "Recommendation"} accent="blue">
                  <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <BusinessScoreRadial result={result} ar={ar} />
                    <div className="min-w-0 flex-1 text-center sm:text-start">
                      <p className="text-2xl font-semibold text-gradient">{result.ai.finalRecommendation}</p>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-300">{result.ai.advice}</p>
                    </div>
                  </div>
                </ResultSection>

                {ranWithoutProject && projects.length > 0 && (
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                    <p className="text-sm font-medium text-blue-200">{ar ? "\u0631\u0628\u0637 \u0627\u0644\u062a\u062d\u0644\u064a\u0644 \u0628\u0645\u0634\u0631\u0648\u0639" : "Link to a project"}</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {ar
                        ? "\u0644\u0645 \u062a\u0636\u0641 \u0627\u0633\u0645 \u0645\u0634\u0631\u0648\u0639 \u0641\u064a \u0627\u0644\u062e\u0637\u0648\u0629 3. \u0627\u062e\u062a\u0631 \u0645\u0634\u0631\u0648\u0639\u0627 \u0644\u0644\u0631\u0628\u0637."
                        : "You skipped a project name in step 3. Attach this analysis to an existing project."}
                    </p>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <select className="flex h-10 flex-1 rounded-lg border border-white/10 bg-zinc-950/60 px-3 text-sm text-zinc-100" value={attachProjectId} onChange={(e) => setAttachProjectId(e.target.value)}>
                        <option value="">{ar ? "\u0627\u062e\u062a\u0631 \u0645\u0634\u0631\u0648\u0639\u0627..." : "Select project..."}</option>
                        {projects.map((p) => (<option key={p.id} value={String(p.id)}>{p.name}</option>))}
                      </select>
                      <Button type="button" variant="secondary" disabled={!attachProjectId || attachBusy} onClick={() => void attachInsightToProject()}>
                        {attachBusy ? (ar ? "\u062c\u0627\u0631\u064a \u0627\u0644\u062d\u0641\u0638..." : "Saving...") : (ar ? "\u0631\u0628\u0637" : "Attach")}
                      </Button>
                    </div>
                    {attachMsg ? <p className="mt-2 text-sm text-zinc-400">{attachMsg}</p> : null}
                  </div>
                )}

                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setStep(1);
                    setResult(null);
                    setProjectName("");
                    setInsightId(null);
                    setRanWithoutProject(false);
                    setAttachProjectId("");
                    setAttachMsg(null);
                  }}
                >
                  {t.startOver}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-zinc-950/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}
