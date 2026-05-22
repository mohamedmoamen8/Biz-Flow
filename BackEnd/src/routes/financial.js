import { Router } from "express";
import { z } from "zod";

const schema = z.object({
  projectId: z.number().int(),
  type: z.string().min(1),
  amount: z.number(),
  date: z.string(),
  description: z.string().optional(),
});

const patchSchema = schema.partial().extend({ projectId: z.number().int().optional() });

function projectOwned(db, projectId, userId) {
  return !!db.prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(projectId, userId);
}

export function financialRouter(db) {
  const r = Router();

  r.get("/", (req, res) => {
    const projectId = req.query.projectId ? Number(req.query.projectId) : null;
    if (projectId) {
      if (!projectOwned(db, projectId, req.userId)) {
        return res.status(404).json({ error: req.t("projectNotFound") });
      }
      const rows = db
        .prepare(
          `SELECT financial_records.* FROM financial_records
           JOIN projects ON projects.id = financial_records.project_id
           WHERE financial_records.project_id = ? AND projects.user_id = ?
           ORDER BY date DESC`
        )
        .all(projectId, req.userId);
      return res.json(rows);
    }
    const rows = db
      .prepare(
        `SELECT financial_records.* FROM financial_records
         JOIN projects ON projects.id = financial_records.project_id
         WHERE projects.user_id = ?
         ORDER BY date DESC`
      )
      .all(req.userId);
    res.json(rows);
  });

  r.post("/", (req, res) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    if (!projectOwned(db, parsed.data.projectId, req.userId)) {
      return res.status(404).json({ error: req.t("projectNotFound") });
    }
    const info = db
      .prepare(
        `INSERT INTO financial_records (project_id, type, amount, date, description) VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        parsed.data.projectId,
        parsed.data.type,
        parsed.data.amount,
        parsed.data.date,
        parsed.data.description ?? null
      );
    const row = db.prepare("SELECT * FROM financial_records WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(row);
  });

  r.patch("/:id", (req, res) => {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const id = Number(req.params.id);
    const cur = db
      .prepare(
        `SELECT financial_records.* FROM financial_records
         JOIN projects ON projects.id = financial_records.project_id
         WHERE financial_records.id = ? AND projects.user_id = ?`
      )
      .get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    const d = parsed.data;
    const project_id = d.projectId ?? cur.project_id;
    if (d.projectId != null && !projectOwned(db, project_id, req.userId)) {
      return res.status(404).json({ error: req.t("projectNotFound") });
    }
    const type = d.type ?? cur.type;
    const amount = d.amount ?? cur.amount;
    const date = d.date ?? cur.date;
    const description = d.description !== undefined ? d.description : cur.description;
    db.prepare(
      `UPDATE financial_records SET project_id = ?, type = ?, amount = ?, date = ?, description = ? WHERE id = ?`
    ).run(project_id, type, amount, date, description, id);
    res.json(db.prepare("SELECT * FROM financial_records WHERE id = ?").get(id));
  });

  r.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const cur = db
      .prepare(
        `SELECT financial_records.id FROM financial_records
         JOIN projects ON projects.id = financial_records.project_id
         WHERE financial_records.id = ? AND projects.user_id = ?`
      )
      .get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    db.prepare("DELETE FROM financial_records WHERE id = ?").run(id);
    res.status(204).send();
  });

  return r;
}

