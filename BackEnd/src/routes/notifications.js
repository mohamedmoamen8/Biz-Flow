import { Router } from "express";
import { z } from "zod";

const createSchema = z.object({
  message: z.string().min(1),
});

export function notificationsRouter(db) {
  const r = Router();

  r.get("/", (req, res) => {
    const rows = db
      .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50")
      .all(req.userId);
    res.json(rows);
  });

  r.post("/", (req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const info = db
      .prepare(`INSERT INTO notifications (user_id, message, read) VALUES (?, ?, 0)`)
      .run(req.userId, parsed.data.message);
    const row = db.prepare("SELECT * FROM notifications WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(row);
  });

  r.patch("/:id/read", (req, res) => {
    const id = Number(req.params.id);
    const info = db
      .prepare("UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?")
      .run(id, req.userId);
    if (info.changes === 0) return res.status(404).json({ error: "Not found" });
    res.json(db.prepare("SELECT * FROM notifications WHERE id = ?").get(id));
  });

  return r;
}
