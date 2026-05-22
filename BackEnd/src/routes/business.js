import { Router } from "express";
import { z } from "zod";
import { runBusinessAnalysis } from "../services/analysis.js";
import { fetchNearbyCompetitors } from "../services/googlePlacesService.js";

const schema = z.object({
  category: z.string().min(1),
  location: z.string().min(1),
  budgetMonthly: z.number().positive().optional(),
  projectId: z.number().int().optional(),
});

const patchInsightSchema = z.object({
  projectId: z.number().int().nullable().optional(),
});

const competitorsSchema = z.object({
  businessType: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
  radius: z.number().int().min(500).max(5000).optional(),
});

export function businessRouter(db) {
  const r = Router();

  r.get("/insights", (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const rows = db
      .prepare(
        `SELECT id, category, location, score, payload_json, created_at, project_id FROM ai_insights WHERE user_id = ? ORDER BY id DESC LIMIT ?`
      )
      .all(req.userId, limit);
    const parsed = rows.map((row) => {
      const { payload_json, ...rest } = row;
      return {
        ...rest,
        payload: JSON.parse(payload_json),
      };
    });
    res.json(parsed);
  });

  r.patch("/insights/:id", (req, res) => {
    const parsed = patchInsightSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ error: req.t("invalidId") });
    const insight = db.prepare("SELECT * FROM ai_insights WHERE id = ? AND user_id = ?").get(id, req.userId);
    if (!insight) return res.status(404).json({ error: req.t("notFound") });
    const projectId = parsed.data.projectId;
    if (projectId !== undefined && projectId !== null) {
      const proj = db
        .prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?")
        .get(projectId, req.userId);
      if (!proj) return res.status(404).json({ error: req.t("projectNotFound") });
    }
    const nextPid = projectId === undefined ? insight.project_id : projectId;
    db.prepare(
      `UPDATE ai_insights SET project_id = ? WHERE id = ? AND user_id = ?`
    ).run(nextPid ?? null, id, req.userId);
    const row = db.prepare("SELECT * FROM ai_insights WHERE id = ?").get(id);
    const { payload_json, ...rest } = row;
    res.json({
      ...rest,
      payload: JSON.parse(payload_json),
    });
  });

  r.post("/analyze", async (req, res) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    if (parsed.data.projectId != null) {
      const proj = db
        .prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?")
        .get(parsed.data.projectId, req.userId);
      if (!proj) return res.status(404).json({ error: req.t("projectNotFound") });
    }
    try {
      const result = await runBusinessAnalysis({ ...parsed.data, lang: req.lang || "en" });
      const payload = JSON.stringify(result);
      const info = db
        .prepare(
          `INSERT INTO ai_insights (project_id, user_id, category, location, payload_json, score)
         VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          parsed.data.projectId ?? null,
          req.userId,
          parsed.data.category,
          parsed.data.location,
          payload,
          result.businessScore
        );

      res.json({
        ...result,
        insightId: info.lastInsertRowid,
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: e.message || "Analysis failed" });
    }
  });

  r.post("/analysis", async (req, res) => {
    const parsed = competitorsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    try {
      const data = await fetchNearbyCompetitors({
        businessType: parsed.data.businessType,
        lat: parsed.data.lat,
        lng: parsed.data.lng,
        radius: parsed.data.radius ?? 3000,
      });
      res.json(data);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: e.message || "Places analysis failed" });
    }
  });

  return r;
}

