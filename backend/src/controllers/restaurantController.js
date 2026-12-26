const restaurantService = require("../services/restaurantService");
const { AppError } = require("../middleware/errorHandler");

async function list(req, res, next) {
  try {
    const query = req.validated.query;
    const result = await restaurantService.list({
      ...query,
      isOpen: query.isOpen === undefined ? undefined : query.isOpen === "true",
    });
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const restaurant = await restaurantService.getById(req.validated.params.id);
    if (!restaurant) {
      throw new AppError("Restaurant not found", 404);
    }
    return res.json({ restaurant });
  } catch (error) {
    return next(error);
  }
}

async function getMenu(req, res, next) {
  try {
    const restaurant = await restaurantService.getMenu(req.validated.params.id);
    if (!restaurant) {
      throw new AppError("Restaurant not found", 404);
    }
    return res.json({ restaurant });
  } catch (error) {
    return next(error);
  }
}

async function search(req, res, next) {
  try {
    const { q, city } = req.validated.query;
    const restaurants = await restaurantService.search(q, city);
    return res.json({ restaurants });
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, getById, getMenu, search };
