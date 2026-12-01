import { Router } from "express";
import type { Request, Response } from "express";
import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../db.js";
import { HttpError } from "../middleware/errorHandler.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

// Ensures the authenticated user owns the target post or is an admin.
const assertOwnerOrAdmin = async (req: Request): Promise<void> => {
  const id = Number(req.params.id);
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    throw new HttpError(404, "Post not found");
  }
  if (req.user!.role !== "ADMIN" && req.user!.userId !== post.authorId) {
    throw new HttpError(403, "Forbidden: not the post owner");
  }
};

router.get("/", async (req: Request, res: Response) => {
  const take = Math.min(Number(req.query.take) || 10, 100);
  const cursor = req.query.cursor ? Number(req.query.cursor) : undefined;

  // Filtering.
  const where: Prisma.PostWhereInput = {};
  if (req.query.published !== undefined) {
    where.published = req.query.published === "true";
  }
  if (req.query.authorId !== undefined) {
    where.authorId = Number(req.query.authorId);
  }
  if (typeof req.query.search === "string" && req.query.search.length > 0) {
    where.title = { contains: req.query.search, mode: "insensitive" };
  }

  // Sorting.
  const sortBy = req.query.sortBy === "title" ? "title" : "createdAt";
  const order = req.query.order === "asc" ? "asc" : "desc";

  const posts = await prisma.post.findMany({
    where,
    take: take + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy: { [sortBy]: order },
    include: { author: true, categories: true },
  });

  let nextCursor: number | null = null;
  if (posts.length > take) {
    const nextItem = posts.pop();
    nextCursor = nextItem ? nextItem.id : null;
  }

  res.json({ data: posts, nextCursor });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const post = await prisma.post.findUnique({
    where: { id },
    include: { author: true, categories: true },
  });
  if (!post) {
    throw new HttpError(404, "Post not found");
  }
  res.json(post);
});

router.post("/", authenticate, async (req: Request, res: Response) => {
  const { title, content, published } = req.body ?? {};
  if (!title || !content) {
    throw new HttpError(400, "title and content are required");
  }
  // The author is always the authenticated user.
  const post = await prisma.post.create({
    data: {
      title,
      content,
      authorId: req.user!.userId,
      published: Boolean(published),
    },
  });
  res.status(201).json(post);
});

router.put("/:id", authenticate, async (req: Request, res: Response) => {
  await assertOwnerOrAdmin(req);
  const id = Number(req.params.id);
  const { title, content, published } = req.body ?? {};
  const post = await prisma.post.update({
    where: { id },
    data: { title, content, published },
  });
  res.json(post);
});

router.delete("/:id", authenticate, async (req: Request, res: Response) => {
  await assertOwnerOrAdmin(req);
  const id = Number(req.params.id);
  await prisma.post.delete({ where: { id } });
  res.status(204).end();
});

export { router as postRoutes };
