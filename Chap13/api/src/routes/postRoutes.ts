import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { Prisma } from "../generated/prisma/client.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

// GET all posts (public, with filtering, search, and pagination)
router.get("/api/v1/posts", async (req: Request, res: Response) => {
  const { search, published, category, page = "1", limit = "10" } = req.query;

  const where: Prisma.PostWhereInput = {};

  if (published !== undefined) {
    where.published = published === "true";
  }
  if (search) {
    where.OR = [
      { title: { contains: String(search), mode: "insensitive" } },
      { content: { contains: String(search), mode: "insensitive" } },
    ];
  }
  if (category) {
    where.categories = { some: { name: String(category) } };
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.max(1, Number(limit) || 10);

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      skip: (pageNum - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  res.status(200).json({
    data: posts,
    meta: { total, page: pageNum, totalPages: Math.ceil(total / pageSize) },
  });
});

// GET single post by id (public)
router.get("/api/v1/posts/:id", async (req: Request, res: Response) => {
  const post = await prisma.post.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      author: { select: { id: true, username: true, email: true } },
    },
  });

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.status(200).json(post);
});

// GET posts by a specific user (public)
router.get(
  "/api/v1/users/:id/posts",
  async (req: Request, res: Response) => {
    const posts = await prisma.post.findMany({
      where: { authorId: Number(req.params.id) },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json(posts);
  }
);

// POST create a post (authenticated — author comes from the token)
router.post(
  "/api/v1/posts",
  authenticate,
  async (req: Request, res: Response) => {
    const { title, content } = req.body;
    const post = await prisma.post.create({
      data: {
        title,
        content,
        author: { connect: { id: req.user!.id } },
      },
      include: {
        author: { select: { id: true, username: true } },
      },
    });
    res.status(201).json(post);
  }
);

// PUT update a post (author or admin only)
router.put(
  "/api/v1/posts/:id",
  authenticate,
  async (req: Request, res: Response) => {
    const post = await prisma.post.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!post) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }

    if (post.authorId !== req.user!.id && req.user!.role !== "ADMIN") {
      res.status(403).json({ error: "FORBIDDEN" });
      return;
    }

    const { title, content, published } = req.body;
    const updated = await prisma.post.update({
      where: { id: post.id },
      data: { title, content, published },
    });
    res.status(200).json(updated);
  }
);

// PATCH publish a post (author or admin only)
router.patch(
  "/api/v1/posts/:id/publish",
  authenticate,
  async (req: Request, res: Response) => {
    const post = await prisma.post.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!post) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }

    if (post.authorId !== req.user!.id && req.user!.role !== "ADMIN") {
      res.status(403).json({ error: "FORBIDDEN" });
      return;
    }

    const updated = await prisma.post.update({
      where: { id: post.id },
      data: { published: true },
    });
    res.status(200).json(updated);
  }
);

// PATCH increment views (public, atomic)
router.patch(
  "/api/v1/posts/:id/view",
  async (req: Request, res: Response) => {
    const post = await prisma.post.update({
      where: { id: Number(req.params.id) },
      data: { views: { increment: 1 } },
    });
    res.status(200).json(post);
  }
);

// DELETE a post (author or admin only)
router.delete(
  "/api/v1/posts/:id",
  authenticate,
  async (req: Request, res: Response) => {
    const post = await prisma.post.findUnique({
      where: { id: Number(req.params.id) },
    });

    if (!post) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }

    if (post.authorId !== req.user!.id && req.user!.role !== "ADMIN") {
      res.status(403).json({ error: "FORBIDDEN" });
      return;
    }

    await prisma.post.delete({ where: { id: post.id } });
    res.status(204).send();
  }
);

// PATCH add categories to a post (authenticated)
router.patch(
  "/api/v1/posts/:id/categories/add",
  authenticate,
  async (req: Request, res: Response) => {
    const { categoryNames } = req.body;
    const post = await prisma.post.update({
      where: { id: Number(req.params.id) },
      data: {
        categories: {
          connectOrCreate: categoryNames.map((name: string) => ({
            where: { name },
            create: { name },
          })),
        },
      },
      include: { categories: true },
    });
    res.status(200).json(post);
  }
);

// PATCH remove a category from a post (authenticated)
router.patch(
  "/api/v1/posts/:id/categories/remove",
  authenticate,
  async (req: Request, res: Response) => {
    const { categoryName } = req.body;
    const post = await prisma.post.update({
      where: { id: Number(req.params.id) },
      data: {
        categories: {
          disconnect: { name: categoryName },
        },
      },
      include: { categories: true },
    });
    res.status(200).json(post);
  }
);

export default router;
