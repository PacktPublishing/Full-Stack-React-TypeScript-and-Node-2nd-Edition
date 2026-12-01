import { PrismaClient } from "./generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// Globally omit the password field from all User queries.
// Routes that need it (e.g. login) override this per-query.
const prisma = new PrismaClient({
  adapter,
  omit: { user: { password: true } },
});

export { prisma };
