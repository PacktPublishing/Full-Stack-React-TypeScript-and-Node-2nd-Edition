import { Router } from "express";
import type { Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { validate } from "../middleware/validate.js";
import { registerSchema, loginSchema } from "../schemas/auth.js";
import { HttpError } from "../middleware/errorHandler.js";
import {
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
} from "../services/authService.js";

const router = Router();

// Throttle auth endpoints to slow down credential-stuffing and brute force:
// at most 10 requests per minute per client IP.
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});

router.use(authLimiter);

router.post("/register", validate(registerSchema), async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  res.status(201).json(result);
});

router.post("/login", validate(loginSchema), async (req: Request, res: Response) => {
  const result = await loginUser(req.body);
  res.json(result);
});

router.post("/refresh", async (req: Request, res: Response) => {
  const { refreshToken } = req.body ?? {};
  if (!refreshToken) {
    throw new HttpError(400, "refreshToken is required");
  }
  const result = await refreshTokens(refreshToken);
  res.json(result);
});

router.post("/logout", async (req: Request, res: Response) => {
  const { refreshToken } = req.body ?? {};
  if (!refreshToken) {
    throw new HttpError(400, "refreshToken is required");
  }
  await logoutUser(refreshToken);
  res.status(204).end();
});

export { router as authRoutes };
