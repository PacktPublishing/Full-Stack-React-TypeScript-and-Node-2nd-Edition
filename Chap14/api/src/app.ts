import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { pinoHttp } from "pino-http";
import { logger } from "./logger.js";
import { config } from "./config.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";
import postRouter from "./routes/postRoutes.js";
import transactionRouter from "./routes/transactionRoutes.js";
import {
  prismaErrorHandler,
  generalErrorHandler,
} from "./middleware/errorHandler.js";

export const app = express();

// Request logging (near the top of the stack)
app.use(pinoHttp({ logger }));

// Security headers
app.use(helmet());

// CORS (after helmet, before rate limiting)
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));

// Health checks first, before auth middleware and rate limiters
app.use(healthRoutes);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

app.use("/api", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/refresh", authLimiter);

// Body parsing and cookies
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Routes
app.use(authRouter);
app.use(userRouter);
app.use(postRouter);
app.use(transactionRouter);

// Error handling (last)
app.use(prismaErrorHandler);
app.use(generalErrorHandler);
