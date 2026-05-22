import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyzeResult } from "@/lib/api";

const tooltipStyle = {
  background: "#09090b",
  border: "1px solid #27272a",
  borderRadius: "8px",
  fontSize: "12px",
};

type Props = {
  result: AnalyzeResult;
  ar: boolean;
};

export function InsightSignalsBar({ result, ar }: Props) {
  const s = result.ai.strengths.length;
  const w = result.ai.weaknesses.length;
  const data = [
    { name: ar ? "\u0646\u0642\u0627\u0637 \u0627\u0644\u0642\u0648\u0629" : "Strengths", value: s, fill: "#34d399" },
    {
      name: ar ? "\u0646\u0642\u0627\u0637 \u0636\u0639\u0641 \u0627\u0644\u0645\u0646\u0627\u0641\u0633\u064a\u0646" : "Weaknesses",
      value: w,
      fill: "#a78bfa",
    },
    {
      name: ar ? "\u0627\u0644\u0645\u0634\u0627\u0639\u0631 (\u0645\u0642\u064a\u0627\u0633)" : "Review sentiment",
      value: Math.round(Math.min(100, Math.max(0, result.reviewSentimentScore))),
      fill: "#38bdf8",
    },
  ];

  const aria = ar
    ? `\u0645\u0642\u0627\u0631\u0646\u0629: \u0642\u0648\u0629 ${s}\u060c \u0636\u0639\u0641 ${w}\u060c \u0645\u0634\u0627\u0639\u0631 ${Math.round(result.reviewSentimentScore)}`
    : `Comparison: ${s} strengths, ${w} weaknesses, sentiment ${Math.round(result.reviewSentimentScore)}`;

  return (
    <div className="h-44 w-full" aria-label={aria} role="img">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={data} margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
          <XAxis type="number" domain={[0, "dataMax + 5"]} stroke="#71717a" fontSize={11} tickLine={false} />
          <YAxis type="category" dataKey="name" width={ar ? 120 : 108} stroke="#a1a1aa" fontSize={10} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#e4e4e7" }} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubScoresRadar({ result, ar }: Props) {
  const { subScores } = result;
  const data = [
    {
      metric: ar ? "\u0627\u0644\u0637\u0644\u0628" : "Demand",
      value: Math.round(subScores.demandScore),
    },
    {
      metric: ar ? "\u0627\u0644\u0645\u0646\u0627\u0641\u0633\u0629" : "Competition",
      value: Math.round(subScores.competitionScore),
    },
    {
      metric: ar ? "\u0627\u0644\u0625\u064a\u062c\u0627\u0631" : "Rent fit",
      value: Math.round(subScores.rentAffordabilityScore),
    },
    {
      metric: ar ? "\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0627\u062a" : "Reviews",
      value: Math.round(subScores.reviewSentimentScore),
    },
  ];

  const aria = ar
    ? `\u0639\u0648\u0627\u0645\u0644 \u0627\u0644\u0633\u0648\u0642: \u0637\u0644\u0628 ${data[0].value}\u060c \u0645\u0646\u0627\u0641\u0633\u0629 ${data[1].value}\u060c \u0625\u064a\u062c\u0627\u0631 ${data[2].value}\u060c \u0645\u0631\u0627\u062c\u0639\u0627\u062a ${data[3].value}`
    : `Market factors: demand ${data[0].value}, competition ${data[1].value}, rent ${data[2].value}, reviews ${data[3].value}`;

  return (
    <div className="mx-auto h-56 w-full max-w-sm" aria-label={aria} role="img">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#3f3f46" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 9 }} />
          <Radar name="Score" dataKey="value" stroke="#818cf8" fill="#6366f1" fillOpacity={0.45} isAnimationActive={false} />
          <Tooltip contentStyle={tooltipStyle} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BusinessScoreRadial({ result, ar }: Props) {
  const score = Math.min(100, Math.max(0, result.businessScore));
  const data = [{ name: "score", value: score, fill: score >= 70 ? "#34d399" : score >= 45 ? "#fbbf24" : "#f87171" }];

  const aria = ar
    ? `\u062f\u0631\u062c\u0629 \u0627\u0644\u0641\u0631\u0635\u0629 ${score} \u0645\u0646 100`
    : `Business score ${score} out of 100`;

  return (
    <div className="relative mx-auto h-44 w-44" aria-label={aria} role="img">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="58%"
          outerRadius="92%"
          barSize={14}
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar background={{ fill: "#27272a" }} dataKey="value" cornerRadius={6} isAnimationActive={false} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-6 text-center">
        <span className="text-2xl font-bold text-white">{score}</span>
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">{ar ? "\u0645\u0646 100" : "/ 100"}</span>
      </div>
    </div>
  );
}
