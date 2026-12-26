const dishService = require("../services/dishService");
const { AppError } = require("../middleware/errorHandler");

function parseFilters(query) {
  return {
    ...query,
    jainFriendly:
      query.jainFriendly === undefined ? undefined : query.jainFriendly === "true",
    allergens: query.allergens
      ? query.allergens.split(",").map((value) => value.trim()).filter(Boolean)
      : [],
  };
}

async function list(req, res, next) {
  try {
    const result = await dishService.list(parseFilters(req.validated.query));
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const dish = await dishService.getById(req.validated.params.id);
    if (!dish) {
      throw new AppError("Dish not found", 404);
    }
    return res.json({ dish });
  } catch (error) {
    return next(error);
  }
}

async function search(req, res, next) {
  try {
    const query = req.validated.query;
    const result = await dishService.search(query.q, parseFilters(query));
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function filter(req, res, next) {
  try {
    const result = await dishService.list(parseFilters(req.validated.query));
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, getById, search, filter };
