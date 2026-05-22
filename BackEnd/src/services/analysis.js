import { generateGeminiText } from "./gemini.js";
import { fetchPlacesData } from "./places.js";

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

/** Heuristic rent (local currency units); not real MLS data. */
export function estimateRent(location, category) {
  const loc = location.toLowerCase();
  let tier = 1;
  if (/cairo|dubai|london|nyc|paris|tokyo/i.test(loc)) tier = 2;
  if (/nasr|heliopolis|maadi|zamalek/i.test(loc)) tier = 2;
  const base = 8000 + tier * 4000;
  const catMul =
    { restaurant: 1.4, cafe: 1.2, gym: 1.3, retail: 1.1, salon: 1.0 }[
      category?.toLowerCase()
    ] || 1.15;
  return Math.round(base * catMul);
}

function averageRating(competitors) {
  if (!competitors.length) return 3.5;
  const sum = competitors.reduce((s, c) => s + (c.rating || 0), 0);
  return Math.round((sum / competitors.length) * 10) / 10;
}

function totalReviewVolume(competitors) {
  return competitors.reduce((s, c) => s + (c.userRatingsTotal || 0), 0);
}

/**
 * Deterministic sub-scores 0–100 for weighted business score.
 */
export function computeSubScores({ competitors, averageRating: avgR, budgetMonthly, rentEstimate }) {
  const n = competitors.length;
  const vol = totalReviewVolume(competitors);

  const demand = clamp(35 + Math.min(vol / 50, 40) + (avgR - 3) * 8, 0, 100);

  const competitionRaw = n;
  const competition = clamp(100 - competitionRaw * 3.5, 0, 100);

  const rent = rentEstimate || estimateRent("", "");
  const budget = budgetMonthly && budgetMonthly > 0 ? budgetMonthly : rent * 6;
  const rentAffordability = clamp(100 - (rent / Math.max(budget / 6, 1)) * 15, 0, 100);

  const sentimentFromRating = clamp((avgR / 5) * 100, 0, 100);

  return {
    demandScore: Math.round(demand),
    competitionScore: Math.round(competition),
    rentAffordabilityScore: Math.round(rentAffordability),
    reviewSentimentScore: Math.round(sentimentFromRating),
  };
}

export function weightedBusinessScore(subs) {
  const s =
    subs.demandScore * 0.3 +
    subs.competitionScore * 0.25 +
    subs.rentAffordabilityScore * 0.2 +
    subs.reviewSentimentScore * 0.25;
  return Math.round(clamp(s, 0, 100));
}

export function tierFromScore(score, lang = "en") {
  if (lang === "ar") {
    if (score >= 80) return "فرصة ممتازة";
    if (score >= 50) return "متوسطة";
    return "مخاطر مرتفعة";
  }
  if (score >= 80) return "Excellent Opportunity";
  if (score >= 50) return "Moderate";
  return "High Risk";
}

/**
 * Rough monthly profit (local currency) from rent, budget, score, and category — not financial advice.
 */
export function estimateProfitHeuristic({
  rentEstimateMonthly,
  budgetMonthly,
  businessScore,
  category,
  lang = "en",
}) {
  const rent = rentEstimateMonthly || 1;
  const budget = budgetMonthly && budgetMonthly > 0 ? budgetMonthly : rent * 6;
  const catRev =
    { restaurant: 1.35, cafe: 1.22, gym: 1.18, retail: 1.12, salon: 1.08 }[
      category?.toLowerCase()
    ] || 1.15;
  const scoreFactor = businessScore / 100;
  const impliedRevenue = rent * (2.2 + scoreFactor * 2.8) * catRev;
  const fixedCosts = rent * 1.12;
  const labor = impliedRevenue * (0.26 + (1 - scoreFactor) * 0.08);
  const other = budget * 0.04;
  const profit = Math.round(Math.max(0, impliedRevenue - fixedCosts - labor - other));
  const profitOutlookSummary = lang === "ar"
    ? `تقدير تقريبي: تم اشتقاق الإيراد من الإيجار ودرجة الفرصة (${businessScore}/100)، ثم خصم تكاليف التشغيل الثابتة والعمالة. هذا تقدير استرشادي وليس نصيحة مالية.`
    : `Heuristic: revenue scaled from rent and business score (${businessScore}/100), minus rent-like fixed costs and labor. Illustrative only - not financial advice.`;
  return { estimatedMonthlyProfit: profit, profitOutlookSummary };
}

function buildAnalysisPrompt(category, location, competitorCount, reviewsText, lang = "en") {
  return `Analyze the following business reviews and market data.

Business Category: ${category}
Location: ${location}
Total Competitors: ${competitorCount}

Reviews:
${reviewsText || "(No review text available — infer from counts only.)"}

Response language: ${lang === "ar" ? "Arabic" : "English"}.\nKeep JSON keys in English exactly as requested and translate ALL string values to the response language.\n\nReturn a JSON object ONLY (no markdown) with exactly these keys:
{
  "overallSentimentScore": <number 0-100>,
  "strengths": [<string>, <string>, <string>],
  "weaknesses": [<string>, <string>, <string>],
  "marketOpportunity": <string>,
  "riskLevel": "Low" | "Medium" | "High",
  "finalRecommendation": "Open" | "Avoid" | "Careful",
  "advice": <string>,
  "profitOutlookSummary": <string, 1-2 sentences on expected margin / profit outlook for this market>,
  "estimatedMonthlyProfit": <number, rough estimated net profit per month in same currency as typical local rent>
}`;
}

function parseJsonLoose(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function runBusinessAnalysis({ category, location, budgetMonthly, lang = "en" }) {
  const places = await fetchPlacesData(category, location, lang);
  const competitors = places.competitors;
  const competitorCount = competitors.length;
  const avgR = averageRating(competitors);
  const rentEstimate = estimateRent(location, category);
  const subs = computeSubScores({
    competitors,
    averageRating: avgR,
    budgetMonthly,
    rentEstimate,
  });

  let aiParsed = null;
  const prompt = buildAnalysisPrompt(category, location, competitorCount, places.reviewsText, lang);

  try {
    const raw = await generateGeminiText(prompt);
    aiParsed = parseJsonLoose(raw);
  } catch (e) {
    const errMessage = e instanceof Error ? e.message : "Unknown error";
    aiParsed = {
      overallSentimentScore: subs.reviewSentimentScore,
      strengths: lang === "ar"
        ? ["دلائل طلب محلي", "فئة نشاط مستقرة", "توفر بيانات المراجعات"]
        : ["Local demand signals", "Established category", "Review data available"],
      weaknesses: lang === "ar"
        ? ["ضغط المنافسة", "التكاليف التشغيلية", "مخاطر تشبع السوق"]
        : ["Competitive pressure", "Operational costs", "Market saturation risk"],
      marketOpportunity: lang === "ar"
        ? "ادمج بين ملاءمة الفئة والموقع مع التحرك بحذر."
        : "Synthesize location and category fit with caution.",
      riskLevel: subs.competitionScore < 40
        ? (lang === "ar" ? "مرتفع" : "High")
        : subs.reviewSentimentScore < 50
          ? (lang === "ar" ? "متوسط" : "Medium")
          : (lang === "ar" ? "منخفض" : "Low"),
      finalRecommendation: subs.reviewSentimentScore >= 60
        ? (lang === "ar" ? "افتح" : "Open")
        : (lang === "ar" ? "بحذر" : "Careful"),
      advice: lang === "ar"
        ? `خدمة Gemini غير متاحة حالياً: ${errMessage}. تم استخدام تقدير بديل.`
        : `Gemini unavailable: ${errMessage}. Using heuristic fallback.`,
      profitOutlookSummary: "",
      estimatedMonthlyProfit: null,
    };
  }

  if (aiParsed) {
    subs.reviewSentimentScore = clamp(
      Number(aiParsed.overallSentimentScore) || subs.reviewSentimentScore,
      0,
      100
    );
  }

  const businessScore = weightedBusinessScore(subs);
  const recommendationTier = tierFromScore(businessScore, lang);

  const profitH = estimateProfitHeuristic({
    rentEstimateMonthly: rentEstimate,
    budgetMonthly,
    businessScore,
    category,
    lang,
  });
  const parsedProfit = Number(aiParsed?.estimatedMonthlyProfit);
  const estimatedMonthlyProfit = Number.isFinite(parsedProfit)
    ? Math.round(parsedProfit)
    : profitH.estimatedMonthlyProfit;
  const profitOutlookSummary =
    (typeof aiParsed?.profitOutlookSummary === "string" && aiParsed.profitOutlookSummary.trim()) ||
    profitH.profitOutlookSummary;

  const ai = {
    overallSentimentScore: aiParsed?.overallSentimentScore ?? subs.reviewSentimentScore,
    strengths: aiParsed?.strengths || [],
    weaknesses: aiParsed?.weaknesses || [],
    marketOpportunity: aiParsed?.marketOpportunity || "",
    riskLevel: aiParsed?.riskLevel || "Medium",
    finalRecommendation: aiParsed?.finalRecommendation || "Careful",
    advice: aiParsed?.advice || "",
    profitOutlookSummary,
    estimatedMonthlyProfit,
  };

  return {
    category,
    location,
    competitors: competitorCount,
    averageRating: avgR,
    reviewSentimentScore: subs.reviewSentimentScore,
    rentEstimateMonthly: rentEstimate,
    riskLevel: ai.riskLevel,
    businessScore,
    recommendationTier,
    placesSource: places.source,
    subScores: subs,
    ai,
  };
}

