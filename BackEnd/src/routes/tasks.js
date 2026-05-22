import { Router } from "express";
import { z } from "zod";

const createSchema = z.object({
  projectId: z.number().int(),
  title: z.string().min(1),
  due_date: z.string().optional().nullable(),
});

const patchSchema = z.object({
  title: z.string().optional(),
  done: z.boolean().optional(),
  due_date: z.string().optional().nullable(),
});

function assertProjectOwned(db, projectId, userId) {
  const row = db.prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?").get(projectId, userId);
  return !!row;
}

export function tasksRouter(db) {
  const r = Router();

  r.get("/", (req, res) => {
    const projectId = req.query.projectId ? Number(req.query.projectId) : null;
    if (!projectId) {
      return res.status(400).json({ error: "projectId query required" });
    }
    if (!assertProjectOwned(db, projectId, req.userId)) {
      return res.status(404).json({ error: req.t("projectNotFound") });
    }
    const rows = db
      .prepare("SELECT * FROM tasks WHERE project_id = ? ORDER BY done ASC, id DESC")
      .all(projectId);
    res.json(rows);
  });

  r.post("/", (req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    if (!assertProjectOwned(db, parsed.data.projectId, req.userId)) {
      return res.status(404).json({ error: req.t("projectNotFound") });
    }
    const info = db
      .prepare(`INSERT INTO tasks (project_id, title, done, due_date) VALUES (?, ?, 0, ?)`)
      .run(parsed.data.projectId, parsed.data.title, parsed.data.due_date ?? null);
    const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(row);
  });

  r.patch("/:id", (req, res) => {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const id = Number(req.params.id);
    const cur = db
      .prepare(
        "SELECT tasks.* FROM tasks JOIN projects ON tasks.project_id = projects.id WHERE tasks.id = ? AND projects.user_id = ?"
      )
      .get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    const d = parsed.data;
    const title = d.title !== undefined ? d.title : cur.title;
    const done = d.done !== undefined ? (d.done ? 1 : 0) : cur.done;
    const due_date = d.due_date !== undefined ? d.due_date : cur.due_date;
    db.prepare(`UPDATE tasks SET title = ?, done = ?, due_date = ? WHERE id = ?`).run(
      title,
      done,
      due_date,
      id
    );
    res.json(db.prepare("SELECT * FROM tasks WHERE id = ?").get(id));
  });

  r.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const cur = db
      .prepare(
        "SELECT tasks.id FROM tasks JOIN projects ON tasks.project_id = projects.id WHERE tasks.id = ? AND projects.user_id = ?"
      )
      .get(id, req.userId);
    if (!cur) return res.status(404).json({ error: req.t("notFound") });
    db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
    res.status(204).send();
  });

  return r;
}

