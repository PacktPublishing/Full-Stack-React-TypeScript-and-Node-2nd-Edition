import type { Request, Response, NextFunction } from "express";
import { Prisma } from "../generated/prisma/client.js";

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "HttpError";
  }
}

// Express 5 forwards rejected async handlers here automatically.
const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  // Map common Prisma error codes to HTTP responses.
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      res.status(404).json({ error: "Record not found" });
      return;
    }
    if (err.code === "P2002") {
      res.status(409).json({ error: "Unique constraint violation" });
      return;
    }
    res.status(400).json({ error: `Database error (${err.code})` });
    return;
  }

  const message = err instanceof Error ? err.message : "Internal Server Error";
  console.error("Unhandled error:", err);
  res.status(500).json({ error: message });
};

const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({ error: "Not Found" });
};

export { errorHandler, notFoundHandler, HttpError };
