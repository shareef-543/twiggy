const prisma = require("../config/database");

function buildWhere(filters = {}) {
  const where = {};
  const restaurant = {};

  if (filters.city) {
    restaurant.city = { equals: filters.city, mode: "insensitive" };
  }
  if (filters.cuisine) {
    restaurant.cuisine = { equals: filters.cuisine, mode: "insensitive" };
  }
  if (Object.keys(restaurant).length > 0) {
    where.restaurant = restaurant;
  }
  if (filters.restaurantId) {
    where.restaurantId = filters.restaurantId;
  }

  if (filters.diet === "vegetarian" || filters.diet === "veg") {
    where.vegType = "veg";
  } else if (filters.diet === "nonvegetarian" || filters.diet === "nonveg") {
    where.vegType = "nonveg";
  } else if (filters.diet === "egg") {
    where.vegType = "egg";
  }

  if (filters.jainFriendly !== undefined) {
    where.jainFriendly = filters.jainFriendly;
  }
  if (filters.allergens?.length) {
    where.NOT = { allergens: { hasSome: filters.allergens } };
  }
  if (filters.spiceLevel !== undefined) {
    where.spiceLevel = filters.spiceLevel;
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {};
    if (filters.minPrice !== undefined) {
      where.price.gte = filters.minPrice;
    }
    if (filters.maxPrice !== undefined) {
      where.price.lte = filters.maxPrice;
    }
  }
  if (filters.rating !== undefined) {
    where.rating = { gte: filters.rating };
  }
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { restaurant: { name: { contains: filters.q, mode: "insensitive" } } },
    ];
  }

  return where;
}

async function list(filters) {
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const where = buildWhere(filters);
  const [items, total] = await Promise.all([
    prisma.dish.findMany({
      where,
      include: { restaurant: true },
      orderBy: [{ rating: "desc" }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.dish.count({ where }),
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

async function getById(id) {
  return prisma.dish.findUnique({
    where: { id },
    include: { restaurant: true },
  });
}

async function search(query, filters = {}) {
  return list({ ...filters, q: query, page: 1, limit: filters.limit || 100 });
}

module.exports = {
  list,
  getById,
  search,
  buildWhere,
};
