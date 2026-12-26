const orderService = require("../services/orderService");

async function checkout(req, res, next) {
  try {
    const order = await orderService.checkout(req.user.id, req.validated.body);
    return res.status(201).json({ order });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const order = await orderService.getById(req.validated.params.id, req.user);
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
}

async function listByUser(req, res, next) {
  try {
    const orders = await orderService.listByUser(
      req.validated.params.id,
      req.user,
    );
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
}

async function confirm(req, res, next) {
  try {
    const order = await orderService.confirm(req.validated.params.id, req.user);
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
}

async function cancel(req, res, next) {
  try {
    const order = await orderService.cancel(req.validated.params.id, req.user);
    return res.json({ order });
  } catch (error) {
    return next(error);
  }
}

module.exports = { checkout, getById, listByUser, confirm, cancel };
