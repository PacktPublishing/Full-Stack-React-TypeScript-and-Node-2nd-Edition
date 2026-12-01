import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { faker } from "@faker-js/faker";
import argon2 from "argon2";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create 5 categories.
  const categoryNames = ["Tech", "Lifestyle", "Travel", "Food", "Science"];
  const categories = [];
  for (const name of categoryNames) {
    const category = await prisma.category.create({ data: { name } });
    categories.push(category);
  }

  // Create 10 users, each with a profile and 3-5 posts.
  for (let i = 0; i < 10; i++) {
    const passwordHash = await argon2.hash("password123");
    const user = await prisma.user.create({
      data: {
        email: faker.internet.email().toLowerCase(),
        name: faker.person.fullName(),
        password: passwordHash,
        // Make the first seeded user an ADMIN.
        role: i === 0 ? "ADMIN" : "USER",
        profile: {
          create: {
            bio: faker.lorem.sentence(),
            avatarUrl: faker.image.avatar(),
          },
        },
      },
    });

    const postCount = faker.number.int({ min: 3, max: 5 });
    for (let p = 0; p < postCount; p++) {
      // Assign a random subset of categories to each post.
      const assigned = faker.helpers.arrayElements(categories, faker.number.int({ min: 0, max: 3 }));
      await prisma.post.create({
        data: {
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraphs(2),
          published: faker.datatype.boolean(),
          authorId: user.id,
          categories: {
            connect: assigned.map((c) => ({ id: c.id })),
          },
        },
      });
    }
  }

  const userCount = await prisma.user.count();
  const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
  const postCount = await prisma.post.count();
  const categoryCount = await prisma.category.count();
  console.log(
    `Seeded ${userCount} users (${adminCount} admin), ${postCount} posts, ${categoryCount} categories.`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
