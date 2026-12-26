const cartService = require("../services/cartService");

async function get(req, res, next) {
  try {
    const cart = await cartService.getByUserId(req.validated.params.userId);
    return res.json({ cart });
  } catch (error) {
    return next(error);
  }
}

async function add(req, res, next) {
  try {
    const cart = await cartService.addItem(req.user.id, req.validated.body);
    return res.status(201).json({ cart });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const cart = await cartService.updateItem(req.user.id, req.validated.body);
    return res.json({ cart });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const cart = await cartService.removeItem(
      req.user.id,
      req.validated.params.itemId,
    );
    return res.json({ cart });
  } catch (error) {
    return next(error);
  }
}

async function clear(req, res, next) {
  try {
    const result = await cartService.clear(req.validated.params.userId);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { get, add, update, remove, clear };
