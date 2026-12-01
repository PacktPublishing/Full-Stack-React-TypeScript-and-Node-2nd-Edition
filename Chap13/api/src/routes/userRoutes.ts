import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

// GET all users (admin only)
router.get(
  "/api/v1/users",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    const users = await prisma.user.findMany({
      include: {
        profile: true,
        _count: { select: { posts: true } },
      },
    });
    res.status(200).json(users);
  }
);

// GET the authenticated user's own record
router.get(
  "/api/v1/users/me",
  authenticate,
  async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { profile: true },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json(user);
  }
);

// GET single user by id (any authenticated user)
router.get(
  "/api/v1/users/:id",
  authenticate,
  async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        profile: true,
        posts: {
          orderBy: { createdAt: "desc" },
          include: { categories: true },
        },
      },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json(user);
  }
);

// PUT update a user (admin only — handles role changes)
router.put(
  "/api/v1/users/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    const { username, email, role } = req.body;
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: { username, email, role },
    });
    res.status(200).json(user);
  }
);

// PUT create or update a user profile (authenticated)
router.put(
  "/api/v1/users/:id/profile",
  authenticate,
  async (req: Request, res: Response) => {
    const userId = Number(req.params.id);
    const { bio, avatar } = req.body;

    if (userId !== req.user!.id && req.user!.role !== "ADMIN") {
      res.status(403).json({ error: "FORBIDDEN" });
      return;
    }

    const profile = await prisma.profile.upsert({
      where: { userId },
      update: { bio, avatar },
      create: { bio, avatar, userId },
    });

    res.status(200).json(profile);
  }
);

// DELETE user (admin only, cascades to profile and posts)
router.delete(
  "/api/v1/users/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    await prisma.user.delete({
      where: { id: Number(req.params.id) },
    });
    res.status(204).send();
  }
);

export default router;
