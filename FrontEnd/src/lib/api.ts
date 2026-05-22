import { clearToken, getToken, setToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

function emitLoading(type: "start" | "end") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(type === "start" ? "bizflow:loading-start" : "bizflow:loading-end"));
}

async function trackedFetch(input: RequestInfo | URL, init?: RequestInit) {
  emitLoading("start");
  try {
    return await fetch(input, init);
  } finally {
    emitLoading("end");
  }
}

function getLangHeader() {
  const l = localStorage.getItem("bizflow_lang") || "en";
  return l.startsWith("ar") ? "ar" : "en";
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = (data as { error?: unknown }).error;
    const msg = typeof err === "string" ? err : err != null ? JSON.stringify(err) : res.statusText;
    throw new Error(msg);
  }
  return data as T;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string>),
    "x-lang": getLangHeader(),
  };
  if (!headers["Content-Type"] && init?.body && typeof init.body === "string") {
    headers["Content-Type"] = "application/json";
  }
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await trackedFetch(`${API_BASE}${path}`, { ...init, headers });
  return parseJson<T>(res);
}

export type User = {
  id: number;
  email: string;
  fullName?: string | null;
  phoneNumber?: string | null;
  created_at?: string;
};

export async function loginRequest(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await trackedFetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-lang": getLangHeader() },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson<{ token: string; user: User }>(res);
  setToken(data.token);
  return data;
}

export async function registerRequest(body: {
  fullName: string;
  phoneNumber: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: User }> {
  const res = await trackedFetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-lang": getLangHeader() },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ token: string; user: User }>(res);
  setToken(data.token);
  return data;
}

export async function fetchMe(): Promise<User> { return apiFetch<User>("/api/auth/me"); }
export function logout(): void { clearToken(); }

export type AnalyzeResult = {
  category: string; location: string; competitors: number; averageRating: number;
  reviewSentimentScore: number; rentEstimateMonthly: number; riskLevel: string;
  businessScore: number; recommendationTier: string; placesSource: string;
  subScores: { demandScore: number; competitionScore: number; rentAffordabilityScore: number; reviewSentimentScore: number; };
  ai: { overallSentimentScore: number; strengths: string[]; weaknesses: string[]; marketOpportunity: string; riskLevel: string; finalRecommendation: string; advice: string; profitOutlookSummary: string; estimatedMonthlyProfit: number; };
};
export type AnalyzeResponse = AnalyzeResult & { insightId: number };
export async function analyzeBusiness(body: { category: string; location: string; budgetMonthly?: number; projectId?: number; }): Promise<AnalyzeResponse> {
  return apiFetch<AnalyzeResponse>("/api/business/analyze", { method: "POST", body: JSON.stringify(body) });
}

export type CompetitorPoint = {
  placeId: string | null;
  name: string;
  rating: number;
  user_ratings_total: number;
  location: { lat: number; lng: number };
};

export async function fetchCompetitorAnalysis(body: {
  businessType: string;
  lat: number;
  lng: number;
  radius?: number;
}): Promise<{ competitors: CompetitorPoint[]; source: string }> {
  return apiFetch<{ competitors: CompetitorPoint[]; source: string }>("/api/business/analysis", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export type InsightRow = { id: number; category: string; location: string; score: number; created_at: string; project_id: number | null; payload: AnalyzeResult; };
export async function patchInsightProject(insightId: number, projectId: number | null): Promise<InsightRow> {
  return apiFetch<InsightRow>(`/api/business/insights/${insightId}`, { method: "PATCH", body: JSON.stringify({ projectId }) });
}
export async function fetchInsights(limit = 30): Promise<InsightRow[]> { return apiFetch<InsightRow[]>(`/api/business/insights?limit=${limit}`); }

export type Project = { id: number; user_id: number; name: string; category: string | null; location: string | null; status: string; created_at: string; };
export async function fetchProjects(): Promise<Project[]> { return apiFetch<Project[]>("/api/projects"); }
export type ProjectOverview = Project & {
  stats: {
    tasksTotal: number;
    tasksDone: number;
    tasksOpen: number;
    resourcesTotal: number;
    financialRecordsTotal: number;
    /** Sum of all financial record amounts (signed by how entries were stored). */
    financialAmountTotal: number;
    /** Per-type totals from `financial_records`. */
    financialByType: { type: string; total: number }[];
    insightsTotal: number;
    avgInsightScore: number | null;
    minInsightScore: number | null;
    maxInsightScore: number | null;
    firstInsightAt: string | null;
    lastInsight: {
      id: number;
      score: number;
      created_at: string;
      category: string;
      location: string;
    } | null;
    /** Chronological insight scores for compact trend chart (oldest → newest). */
    scoreSeries: { n: number; score: number; created_at: string }[];
  };
};
export async function fetchProjectOverview(): Promise<ProjectOverview[]> {
  return apiFetch<ProjectOverview[]>("/api/projects/overview");
}
export async function fetchProject(id: number): Promise<Project> { return apiFetch<Project>(`/api/projects/${id}`); }
export async function createProject(body: { name: string; category?: string; location?: string; status?: string; }): Promise<Project> {
  return apiFetch<Project>("/api/projects", { method: "POST", body: JSON.stringify(body) });
}
export async function deleteProject(id: number): Promise<void> {
  const res = await trackedFetch(`${API_BASE}/api/projects/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken() || ""}`, "x-lang": getLangHeader() },
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
}

export type DashboardStats = {
  projectsCount: number;
  insightsCount: number;
  avgScore: number;
  lastInsight: {
    id: number;
    score: number;
    category: string;
    location: string;
    created_at: string;
  } | null;
};
export async function fetchDashboardStats(): Promise<DashboardStats> {
  return apiFetch<DashboardStats>("/api/dashboard/stats");
}

export type TaskRow = { id: number; project_id: number; title: string; done: number; due_date: string | null; };
export async function fetchTasks(projectId: number): Promise<TaskRow[]> { return apiFetch<TaskRow[]>(`/api/tasks?projectId=${projectId}`); }
export async function createTask(body: { projectId: number; title: string; due_date?: string | null; }): Promise<TaskRow> {
  return apiFetch<TaskRow>("/api/tasks", { method: "POST", body: JSON.stringify({ projectId: body.projectId, title: body.title, due_date: body.due_date ?? null }) });
}
export async function updateTask(id: number, body: { title?: string; done?: boolean; due_date?: string | null }): Promise<TaskRow> {
  return apiFetch<TaskRow>(`/api/tasks/${id}`, { method: "PATCH", body: JSON.stringify(body) });
}
export async function deleteTask(id: number): Promise<void> {
  const res = await trackedFetch(`${API_BASE}/api/tasks/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${getToken() || ""}`, "x-lang": getLangHeader() } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
}

export type FinancialRecord = { id: number; project_id: number; type: string; amount: number; date: string; description: string | null; };
export async function fetchFinancialRecords(projectId: number): Promise<FinancialRecord[]> { return apiFetch<FinancialRecord[]>(`/api/financial?projectId=${projectId}`); }
export async function createFinancialRecord(body: { projectId: number; type: string; amount: number; date: string; description?: string; }): Promise<FinancialRecord> {
  return apiFetch<FinancialRecord>("/api/financial", { method: "POST", body: JSON.stringify(body) });
}
export async function deleteFinancialRecord(id: number): Promise<void> {
  const res = await trackedFetch(`${API_BASE}/api/financial/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${getToken() || ""}`, "x-lang": getLangHeader() } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
}

export type ResourceRow = { id: number; project_id: number; title: string; url: string | null; notes: string | null; };
export async function fetchResourceRows(projectId: number): Promise<ResourceRow[]> { return apiFetch<ResourceRow[]>(`/api/resources?projectId=${projectId}`); }
export async function createResourceRow(body: { projectId: number; title: string; url?: string; notes?: string; }): Promise<ResourceRow> {
  return apiFetch<ResourceRow>("/api/resources", { method: "POST", body: JSON.stringify(body) });
}
export async function deleteResourceRow(id: number): Promise<void> {
  const res = await trackedFetch(`${API_BASE}/api/resources/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${getToken() || ""}`, "x-lang": getLangHeader() } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
}

export async function chatSend(body: { messages: { role: "user" | "assistant" | "system"; content: string }[]; sessionId?: string; context?: { category?: string; location?: string }; }): Promise<{ reply: string; sessionId: string }> {
  return apiFetch<{ reply: string; sessionId: string }>("/api/ai/chat", { method: "POST", body: JSON.stringify(body) });
}
