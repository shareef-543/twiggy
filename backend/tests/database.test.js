const test = require("node:test");
const assert = require("node:assert/strict");
const { PrismaClient } = require("@prisma/client");

test(
  "database connection and seeded counts",
  { skip: !process.env.DATABASE_URL },
  async () => {
    const prisma = new PrismaClient();
    try {
      await prisma.$connect();
      assert.equal(await prisma.restaurant.count(), 120);
      assert.equal(await prisma.dish.count(), 3000);
      assert.equal(await prisma.customerIntent.count(), 40);
      const restaurantIds = await prisma.restaurant.findMany({
        select: { id: true },
      });
      assert.equal(
        await prisma.dish.count({
          where: {
            restaurantId: {
              notIn: restaurantIds.map((restaurant) => restaurant.id),
            },
          },
        }),
        0,
      );
    } finally {
      await prisma.$disconnect();
    }
  },
);
