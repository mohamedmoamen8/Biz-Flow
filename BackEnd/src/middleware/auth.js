import jwt from "jsonwebtoken";

export function getJwtSecret() {
  return process.env.JWT_SECRET || "bizflow-dev-secret-change-in-production";
}

export function requireAuth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith("Bearer ")) {
    return res.status(401).json({ error: req.t ? req.t("unauthorized") : "Unauthorized" });
  }
  const token = h.slice(7);
  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: req.t ? req.t("invalidToken") : "Invalid or expired token" });
  }
}

