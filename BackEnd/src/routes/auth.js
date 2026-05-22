import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { getJwtSecret, requireAuth } from "../middleware/auth.js";

const registerSchema = z.object({
  fullName: z.string().min(3),
  phoneNumber: z.string().regex(/^\+?[1-9]\d{7,14}$/),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export function authRouter(db) {
  const r = Router();

  r.post("/register", (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { fullName, phoneNumber, email, password } = parsed.data;
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return res.status(409).json({ error: req.t("emailExists") });
    }
    const existingPhone = db.prepare("SELECT id FROM users WHERE phone_number = ?").get(phoneNumber);
    if (existingPhone) {
      return res.status(409).json({ error: req.t("phoneExists") });
    }
    const hash = bcrypt.hashSync(password, 10);
    const info = db
      .prepare("INSERT INTO users (email, full_name, phone_number, password_hash) VALUES (?, ?, ?, ?)")
      .run(email, fullName, phoneNumber, hash);
    const user = { id: info.lastInsertRowid, email, fullName, phoneNumber };
    res.status(201).json({ token: signToken(user.id), user });
  });

  r.post("/login", (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { email, password } = parsed.data;
    const row = db
      .prepare("SELECT id, email, full_name, phone_number, password_hash FROM users WHERE email = ?")
      .get(email);
    if (!row || !row.password_hash) {
      return res.status(401).json({ error: req.t("invalidCredentials") });
    }
    if (!bcrypt.compareSync(password, row.password_hash)) {
      return res.status(401).json({ error: req.t("invalidCredentials") });
    }
    res.json({
      token: signToken(row.id),
      user: {
        id: row.id,
        email: row.email,
        fullName: row.full_name ?? null,
        phoneNumber: row.phone_number ?? null,
      },
    });
  });

  r.get("/me", requireAuth, (req, res) => {
    const row = db
      .prepare("SELECT id, email, full_name, phone_number, created_at FROM users WHERE id = ?")
      .get(req.userId);
    if (!row) return res.status(404).json({ error: req.t("notFound") });
    res.json({
      id: row.id,
      email: row.email,
      fullName: row.full_name ?? null,
      phoneNumber: row.phone_number ?? null,
      created_at: row.created_at,
    });
  });

  return r;
}

