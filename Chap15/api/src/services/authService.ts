import argon2 from "argon2";
import { prisma } from "../db.js";
import { HttpError } from "../middleware/errorHandler.js";
import { createAccessToken, createRefreshToken } from "../utils/jwt.js";
import type { RegisterInput, LoginInput } from "../schemas/auth.js";

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const issueTokens = async (userId: number, role: string) => {
  const accessToken = await createAccessToken(userId, role);
  const refreshToken = createRefreshToken();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
  await prisma.refreshToken.create({
    data: { token: refreshToken, expiresAt, userId },
  });
  return { accessToken, refreshToken };
};

const registerUser = async (input: RegisterInput) => {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new HttpError(409, "Email already registered");
  }

  const passwordHash = await argon2.hash(input.password);
  // Password is excluded from the result by the global omit.
  const user = await prisma.user.create({
    data: { email: input.email, name: input.name, password: passwordHash },
  });

  const tokens = await issueTokens(user.id, user.role);
  return { user, ...tokens };
};

const loginUser = async (input: LoginInput) => {
  // Override the global omit so we can read the password for verification.
  const userWithPassword = await prisma.user.findUnique({
    where: { email: input.email },
    omit: { password: false },
  });
  if (!userWithPassword) {
    throw new HttpError(401, "Invalid credentials");
  }

  const valid = await argon2.verify(userWithPassword.password, input.password);
  if (!valid) {
    throw new HttpError(401, "Invalid credentials");
  }

  const tokens = await issueTokens(userWithPassword.id, userWithPassword.role);

  // Strip the password before returning the user.
  const { password: _password, ...user } = userWithPassword;
  return { user, ...tokens };
};

const refreshTokens = async (oldToken: string) => {
  const stored = await prisma.refreshToken.findUnique({ where: { token: oldToken } });
  if (!stored) {
    throw new HttpError(401, "Invalid refresh token");
  }
  if (stored.expiresAt < new Date()) {
    throw new HttpError(401, "Refresh token expired");
  }

  // Rotate atomically: delete the old token guarded by its unique value.
  // deleteMany returns a count so we can gate on it (rather than delete,
  // which throws P2025 -> 500 when two concurrent requests race).
  const { count } = await prisma.refreshToken.deleteMany({ where: { token: oldToken } });
  if (count === 0) {
    // Another concurrent request already rotated this token.
    throw new HttpError(401, "Invalid refresh token");
  }

  const user = await prisma.user.findUnique({ where: { id: stored.userId } });
  if (!user) {
    throw new HttpError(401, "Invalid refresh token");
  }

  const tokens = await issueTokens(user.id, user.role);
  return { user, ...tokens };
};

const logoutUser = async (token: string) => {
  await prisma.refreshToken.deleteMany({ where: { token } });
};

export { registerUser, loginUser, refreshTokens, logoutUser };
