import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });
import express from "express";
import cors from "cors";
import { openDatabase } from "./db/migrate.js";
import { requireAuth } from "./middleware/auth.js";
import { resolveLang } from "./middleware/lang.js";
import { authRouter } from "./routes/auth.js";
import { businessRouter } from "./routes/business.js";
import { aiRouter } from "./routes/ai.js";
import { projectsRouter } from "./routes/projects.js";
import { financialRouter } from "./routes/financial.js";
import { resourcesRouter } from "./routes/resources.js";
import { notificationsRouter } from "./routes/notifications.js";
import { tasksRouter } from "./routes/tasks.js";
import { dashboardRouter } from "./routes/dashboard.js";

const PORT = Number(process.env.PORT) || 4000;
const app = express();
const db = openDatabase();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", "https://biz-flow-ashen.vercel.app"],
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(resolveLang);

app.get("/api/health", (_, res) => {
  res.json({ ok: true, service: "bizflow" });
});

app.use("/api/auth", authRouter(db));
app.use("/api/business", requireAuth, businessRouter(db));
app.use("/api/dashboard", requireAuth, dashboardRouter(db));
app.use("/api/ai", requireAuth, aiRouter(db));
app.use("/api/projects", requireAuth, projectsRouter(db));
app.use("/api/tasks", requireAuth, tasksRouter(db));
app.use("/api/financial", requireAuth, financialRouter(db));
app.use("/api/resources", requireAuth, resourcesRouter(db));
app.use("/api/notifications", requireAuth, notificationsRouter(db));

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || req.t("serverError") });
});

const server = app.listen(PORT, () => {
  console.log(`BIZFLOW API http://localhost:${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `[BIZFLOW] Port ${PORT} is already in use. Stop the other process (e.g. an old \`node\` server) or set PORT=4001 in server/.env`
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});
