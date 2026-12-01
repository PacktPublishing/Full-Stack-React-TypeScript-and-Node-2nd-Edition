import type { Request, Response, NextFunction } from "express";

// Role-based authorization factory. Allows the request only if the
// authenticated user holds one of the listed roles.
const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden: insufficient role" });
      return;
    }
    next();
  };
};

export { authorize };
