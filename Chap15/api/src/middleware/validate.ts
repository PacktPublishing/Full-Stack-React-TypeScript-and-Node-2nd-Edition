import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

// Generic Zod body validator. On failure returns a structured 400 response.
const validate = <T>(schema: ZodType<T>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: "Validation failed",
        details: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }
    req.body = result.data;
    next();
  };
};

export { validate };
