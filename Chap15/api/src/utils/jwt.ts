import { SignJWT, jwtVerify } from "jose";
import { randomUUID } from "node:crypto";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET ?? "";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET ?? "";

if (!ACCESS_TOKEN_SECRET) {
  throw new Error("ACCESS_TOKEN_SECRET is not set");
}
if (!REFRESH_TOKEN_SECRET) {
  throw new Error("REFRESH_TOKEN_SECRET is not set");
}

const accessSecret = new TextEncoder().encode(ACCESS_TOKEN_SECRET);

interface AccessTokenPayload {
  userId: number;
  role: string;
}

const createAccessToken = async (userId: number, role: string): Promise<string> => {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(accessSecret);
};

// Refresh tokens are opaque random values stored in the database.
const createRefreshToken = (): string => {
  return randomUUID();
};

const verifyAccessToken = async (token: string): Promise<AccessTokenPayload> => {
  const { payload } = await jwtVerify(token, accessSecret, { algorithms: ["HS256"] });
  if (!payload.sub) {
    throw new Error("Invalid token: missing subject");
  }
  return { userId: Number(payload.sub), role: String(payload.role) };
};

export { createAccessToken, createRefreshToken, verifyAccessToken };
export type { AccessTokenPayload };
