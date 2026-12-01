import { Router } from "express";
import type { Request, Response } from "express";
import argon2 from "argon2";
import { prisma } from "../db.js";
import { HttpError } from "../middleware/errorHandler.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

// Listing all users is restricted to admins.
router.get("/", authenticate, authorize("ADMIN"), async (req: Request, res: Response) => {
  const take = Math.min(Number(req.query.take) || 10, 100);
  const cursor = req.query.cursor ? Number(req.query.cursor) : undefined;

  const users = await prisma.user.findMany({
    take: take + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy: { id: "asc" },
    include: { profile: true, posts: true },
  });

  let nextCursor: number | null = null;
  if (users.length > take) {
    const nextItem = users.pop();
    nextCursor = nextItem ? nextItem.id : null;
  }

  res.json({ data: users, nextCursor });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const user = await prisma.user.findUnique({
    where: { id },
    include: { profile: true, posts: true },
  });
  if (!user) {
    throw new HttpError(404, "User not found");
  }
  res.json(user);
});

router.post("/", authenticate, async (req: Request, res: Response) => {
  const { email, name, password } = req.body ?? {};
  if (!email || !name || !password) {
    throw new HttpError(400, "email, name and password are required");
  }
  const passwordHash = await argon2.hash(password);
  const user = await prisma.user.create({
    data: { email, name, password: passwordHash },
  });
  res.status(201).json(user);
});

// A user can update only their own record, unless they are an admin.
router.put("/:id", authenticate, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (req.user!.role !== "ADMIN" && req.user!.userId !== id) {
    throw new HttpError(403, "Forbidden: cannot modify another user");
  }
  const { email, name } = req.body ?? {};
  const user = await prisma.user.update({
    where: { id },
    data: { email, name },
  });
  res.json(user);
});

// Only admins may delete users.
router.delete("/:id", authenticate, authorize("ADMIN"), async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await prisma.user.delete({ where: { id } });
  res.status(204).end();
});

export { router as userRoutes };
