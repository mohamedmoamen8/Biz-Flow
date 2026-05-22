import { Router } from "express";

export function dashboardRouter(db) {
  const r = Router();

  r.get("/stats", (req, res) => {
    const userId = req.userId;
    const projectsCount =
      db.prepare("SELECT COUNT(*) AS c FROM projects WHERE user_id = ?").get(userId)?.c ?? 0;
    const insightsCount =
      db.prepare("SELECT COUNT(*) AS c FROM ai_insights WHERE user_id = ?").get(userId)?.c ?? 0;
    const avgScore =
      db
        .prepare("SELECT ROUND(COALESCE(AVG(score), 0), 1) AS v FROM ai_insights WHERE user_id = ?")
        .get(userId)?.v ?? 0;
    const lastInsight = db
      .prepare(
        "SELECT id, score, category, location, created_at FROM ai_insights WHERE user_id = ? ORDER BY id DESC LIMIT 1"
      )
      .get(userId);

    res.json({
      projectsCount,
      insightsCount,
      avgScore,
      lastInsight: lastInsight ?? null,
    });
  });

  return r;
}
