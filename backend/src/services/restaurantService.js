const prisma = require("../config/database");

function buildWhere(filters = {}) {
  const where = {};
  if (filters.city) {
    where.city = { equals: filters.city, mode: "insensitive" };
  }
  if (filters.cuisine) {
    where.cuisine = { equals: filters.cuisine, mode: "insensitive" };
  }
  if (filters.isOpen !== undefined) {
    where.isOpen = filters.isOpen;
  }
  return where;
}

async function list(filters) {
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const where = buildWhere(filters);
  const [items, total] = await Promise.all([
    prisma.restaurant.findMany({
      where,
      orderBy: { id: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.restaurant.count({ where }),
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function getById(id) {
  return prisma.restaurant.findUnique({ where: { id } });
}

async function getMenu(id) {
  return prisma.restaurant.findUnique({
    where: { id },
    include: {
      dishes: {
        orderBy: { id: "asc" },
      },
    },
  });
}

async function search(query, city) {
  const where = {
    OR: [
      { name: { contains: query, mode: "insensitive" } },
      { cuisine: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
    ],
  };
  if (city) {
    where.city = { equals: city, mode: "insensitive" };
  }
  return prisma.restaurant.findMany({
    where,
    orderBy: [{ rating: "desc" }, { id: "asc" }],
    take: 100,
  });
}

module.exports = {
  list,
  getById,
  getMenu,
  search,
};
