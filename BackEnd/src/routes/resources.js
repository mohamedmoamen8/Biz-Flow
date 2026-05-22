import { Router } from "express";
import { z } from "zod";

const schema = z.object({
  projectId: z.number().int(),
  title: z.string().min(1),
  url: z.string().optional(),
  notes: z.string().optional(),
});

const patchSchema = schema.partial().extend({ projectId: z.number().int().optional() });

function projectOwned(db, projectId, userId) {
  return !!db.prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(projectId, userId);
}

export function resourcesRouter(db) {
  const r = Router();

  r.get("/", (req, res) => {
    const projectId = req.query.projectId ? Number(req.query.projectId) : null;
    if (projectId) {
      if (!projectOwned(db, projectId, req.userId)) {
        return res.status(404).json({ error: req.t("projectNotFound") });
      }
      const rows = db
        .prepare(
          `SELECT resources.* FROM resources
           JOIN projects ON projects.id = resources.project_id
           WHERE resources.project_id = ? AND projects.user_id = ?
           ORDER BY resources.id DESC`
        )
        .all(projectId, req.userId);
      return res.json(rows);
    }
    const rows = db
      .prepare(
        `SELECT resources.* FROM resources
         JOIN projects ON projects.id = resources.project_id
         WHERE projects.user_id = ?
         ORDER BY resources.id DESC`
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
      .prepare(`INSERT INTO resources (project_id, title, url, notes) VALUES (?, ?, ?, ?)`)
      .run(
        parsed.data.projectId,
        parsed.data.title,
        parsed.data.url ?? null,
        parsed.data.notes ?? null
      );
    const row = db.prepare("SELECT * FROM resources WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(row);
  });

  r.patch("/:id", (req, res) => {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const id = Number(req.params.id);
    const cur = db
      .prepare(
        `SELECT resources.* FROM resources
         JOIN projects ON projects.id = resources.project_id
         WHERE resources.id = ? AND projects.user_id = ?`
      )
      .get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    const d = parsed.data;
    const project_id = d.projectId ?? cur.project_id;
    if (d.projectId != null && !projectOwned(db, project_id, req.userId)) {
      return res.status(404).json({ error: req.t("projectNotFound") });
    }
    const title = d.title ?? cur.title;
    const url = d.url !== undefined ? d.url : cur.url;
    const notes = d.notes !== undefined ? d.notes : cur.notes;
    db.prepare(`UPDATE resources SET project_id = ?, title = ?, url = ?, notes = ? WHERE id = ?`).run(
      project_id,
      title,
      url,
      notes,
      id
    );
    res.json(db.prepare("SELECT * FROM resources WHERE id = ?").get(id));
  });

  r.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const cur = db
      .prepare(
        `SELECT resources.id FROM resources
         JOIN projects ON projects.id = resources.project_id
         WHERE resources.id = ? AND projects.user_id = ?`
      )
      .get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    db.prepare("DELETE FROM resources WHERE id = ?").run(id);
    res.status(204).send();
  });

  return r;
}

