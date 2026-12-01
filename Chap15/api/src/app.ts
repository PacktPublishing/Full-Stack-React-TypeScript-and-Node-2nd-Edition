import express from "express";
import helmet from "helmet";
import cors from "cors";
import { prisma } from "./db.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { userRoutes } from "./routes/userRoutes.js";
import { postRoutes } from "./routes/postRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";

const app = express();

// Security headers before routes.
app.use(helmet());
// CORS origin is configurable. When CORS_ORIGIN is unset we fall back to
// reflecting the request origin (useful in development).
const corsOrigin = process.env.CORS_ORIGIN;
app.use(cors(corsOrigin ? { origin: corsOrigin.split(",").map((o) => o.trim()) } : {}));
app.use(express.json());
app.use(requestLogger);

// Liveness probe: returns 200 as long as the process is up. It must not depend
// on external services so a transient DB outage does not trigger a restart.
app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

// Readiness probe: confirms the process can reach the database before it is
// allowed to receive traffic.
app.get("/readyz", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ready" });
    return;
  } catch {
    res.status(503).json({ status: "not ready" });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/posts", postRoutes);

// 404 for unmatched routes.
app.use(notFoundHandler);

// Error-handling middleware must be registered LAST.
app.use(errorHandler);

export { app };
