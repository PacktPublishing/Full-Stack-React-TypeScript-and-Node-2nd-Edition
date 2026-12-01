import "dotenv/config";
import * as argon2 from "argon2";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean existing data (reverse dependency order)
  await prisma.$transaction([
    prisma.refreshToken.deleteMany(),
    prisma.post.deleteMany(),
    prisma.profile.deleteMany(),
    prisma.user.deleteMany(),
    prisma.category.deleteMany(),
  ]);

  const password = await argon2.hash("password123", {
    type: argon2.argon2id,
  });

  const ts = await prisma.category.create({
    data: { name: "TypeScript" },
  });

  // An admin user so you can verify role-based access
  await prisma.user.create({
    data: {
      username: "jon",
      email: "jon@example.com",
      password,
      role: "ADMIN",
      profile: {
        create: { bio: "Full-stack developer" },
      },
      posts: {
        create: {
          title: "Getting Started with TypeScript",
          content: "TypeScript adds static typing to JavaScript.",
          published: true,
          views: 142,
          categories: { connect: [{ id: ts.id }] },
        },
      },
    },
  });

  // A regular user
  await prisma.user.create({
    data: {
      username: "dave",
      email: "dave@example.com",
      password,
      role: "USER",
    },
  });

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
