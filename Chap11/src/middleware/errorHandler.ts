import { Request, Response, NextFunction } from "express";
import { Prisma } from "../generated/prisma/client.js";
import { AuthError } from "../errors.js";

export function prismaErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002": {
        // Unique constraint violation
        res.status(409).json({
          error: `A record with that value already exists`,
        });
        return;
      }
      case "P2025": {
        // Record not found
        res.status(404).json({
          error: "Record not found",
        });
        return;
      }
      case "P2003": {
        // Foreign key constraint failure
        res.status(409).json({
          error: "Cannot complete operation due to a "
            + "related record constraint",
        });
        return;
      }
      default: {
        console.error(`Prisma error ${err.code}: ${err.message}`);
        res.status(500).json({ error: "Database error" });
        return;
      }
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      error: "Invalid data provided",
    });
    return;
  }

  // Pass non-Prisma errors to the next handler
  next(err);
}

export function generalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Client-facing auth failures (e.g. duplicate email, bad credentials)
  if (err instanceof AuthError) {
    res.status(400).json({ error: err.message });
    return;
  }

  console.error(err.message);
  res.status(500).json({ error: "Internal server error" });
}
