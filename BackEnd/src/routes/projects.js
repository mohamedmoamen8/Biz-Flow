import { Router } from "express";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  category: z.string().optional(),
  location: z.string().optional(),
  status: z.string().optional(),
});

const patchSchema = z.object({
  name: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  status: z.string().optional(),
});

export function projectsRouter(db) {
  const r = Router();

  r.get("/overview", (req, res) => {
    const projects = db
      .prepare("SELECT * FROM projects WHERE user_id = ? ORDER BY id DESC")
      .all(req.userId);

    const taskCountsStmt = db.prepare(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN done = 1 THEN 1 ELSE 0 END) AS done FROM tasks WHERE project_id = ?"
    );
    const resourcesCountStmt = db.prepare("SELECT COUNT(*) AS total FROM resources WHERE project_id = ?");
    const financialCountStmt = db.prepare("SELECT COUNT(*) AS total FROM financial_records WHERE project_id = ?");
    const insightStatsStmt = db.prepare(
      `SELECT COUNT(*) AS total, AVG(score) AS avgScore FROM ai_insights WHERE project_id = ? AND user_id = ?`
    );
    const lastInsightStmt = db.prepare(
      `SELECT id, score, created_at, category, location
       FROM ai_insights
       WHERE project_id = ? AND user_id = ?
       ORDER BY id DESC LIMIT 1`
    );
    const scoreSeriesStmt = db.prepare(
      `SELECT score, created_at
       FROM ai_insights
       WHERE project_id = ? AND user_id = ?
       ORDER BY datetime(created_at) ASC, id ASC
       LIMIT 24`
    );
    const insightMinMaxStmt = db.prepare(
      `SELECT MIN(score) AS minScore, MAX(score) AS maxScore
       FROM ai_insights WHERE project_id = ? AND user_id = ?`
    );
    const firstInsightStmt = db.prepare(
      `SELECT MIN(created_at) AS firstAt
       FROM ai_insights WHERE project_id = ? AND user_id = ?`
    );
    const financialSumStmt = db.prepare(
      `SELECT COALESCE(SUM(amount), 0) AS total FROM financial_records WHERE project_id = ?`
    );
    const financialByTypeStmt = db.prepare(
      `SELECT type, SUM(amount) AS total
       FROM financial_records WHERE project_id = ?
       GROUP BY type
       ORDER BY ABS(SUM(amount)) DESC`
    );

    const rows = projects.map((p) => {
      const taskCounts = taskCountsStmt.get(p.id);
      const resourcesCount = resourcesCountStmt.get(p.id);
      const financialCount = financialCountStmt.get(p.id);
      const insightStats = insightStatsStmt.get(p.id, req.userId);
      const lastInsight = lastInsightStmt.get(p.id, req.userId) || null;
      const rawSeries = scoreSeriesStmt.all(p.id, req.userId);
      const scoreSeries = rawSeries.map((row, i) => ({
        n: i + 1,
        score: Number(row.score),
        created_at: row.created_at,
      }));
      const tasksTotal = Number(taskCounts?.total || 0);
      const tasksDone = Number(taskCounts?.done || 0);
      const mm = insightMinMaxStmt.get(p.id, req.userId);
      const firstRow = firstInsightStmt.get(p.id, req.userId);
      const finSum = financialSumStmt.get(p.id);
      const financialByType = financialByTypeStmt.all(p.id).map((r) => ({
        type: String(r.type),
        total: Number(r.total),
      }));
      return {
        ...p,
        stats: {
          tasksTotal,
          tasksDone,
          tasksOpen: Math.max(0, tasksTotal - tasksDone),
          resourcesTotal: Number(resourcesCount?.total || 0),
          financialRecordsTotal: Number(financialCount?.total || 0),
          financialAmountTotal: finSum != null ? Number(finSum.total) : 0,
          financialByType,
          insightsTotal: Number(insightStats?.total || 0),
          avgInsightScore: insightStats?.avgScore != null ? Math.round(Number(insightStats.avgScore)) : null,
          minInsightScore: mm?.minScore != null ? Math.round(Number(mm.minScore)) : null,
          maxInsightScore: mm?.maxScore != null ? Math.round(Number(mm.maxScore)) : null,
          firstInsightAt: firstRow?.firstAt ?? null,
          lastInsight,
          scoreSeries,
        },
      };
    });

    res.json(rows);
  });

  r.get("/", (req, res) => {
    const rows = db
      .prepare("SELECT * FROM projects WHERE user_id = ? ORDER BY id DESC")
      .all(req.userId);
    res.json(rows);
  });

  r.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: req.t("invalidId") });
    const row = db.prepare("SELECT * FROM projects WHERE id = ? AND user_id = ?").get(id, req.userId);
    if (!row) return res.status(404).json({ error: req.t("notFound") });
    res.json(row);
  });

  r.post("/", (req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const info = db
      .prepare(
        `INSERT INTO projects (user_id, name, category, location, status) VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        req.userId,
        parsed.data.name,
        parsed.data.category ?? null,
        parsed.data.location ?? null,
        parsed.data.status ?? "active"
      );
    const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(row);
  });

  r.patch("/:id", (req, res) => {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const id = Number(req.params.id);
    const cur = db.prepare("SELECT * FROM projects WHERE id = ? AND user_id = ?").get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    const n = { ...cur, ...parsed.data };
    db.prepare(
      `UPDATE projects SET name = ?, category = ?, location = ?, status = ? WHERE id = ? AND user_id = ?`
    ).run(n.name, n.category, n.location, n.status, id, req.userId);
    res.json(db.prepare("SELECT * FROM projects WHERE id = ?").get(id));
  });

  r.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: req.t("invalidId") });
    const project = db.prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(id, req.userId);
    if (!project) return res.status(404).json({ error: req.t("notFound") });

    const hardDelete = db.transaction((projectId, userId) => {
      db.prepare("DELETE FROM tasks WHERE project_id = ?").run(projectId);
      db.prepare("DELETE FROM resources WHERE project_id = ?").run(projectId);
      db.prepare("DELETE FROM financial_records WHERE project_id = ?").run(projectId);
      db.prepare("DELETE FROM ai_insights WHERE project_id = ? AND user_id = ?").run(projectId, userId);
      db.prepare("DELETE FROM projects WHERE id = ? AND user_id = ?").run(projectId, userId);
    });

    hardDelete(id, req.userId);
    res.status(204).send();
  });

  return r;
}

