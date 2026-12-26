const deliveryService = require("../services/deliveryService");

async function getTracking(req, res, next) {
  try {
    const tracking = await deliveryService.getTracking(
      req.validated.params.orderId,
      req.user,
    );
    return res.json({ tracking });
  } catch (error) {
    return next(error);
  }
}

async function getEta(req, res, next) {
  try {
    const eta = await deliveryService.getEta(
      req.validated.params.orderId,
      req.user,
    );
    return res.json({ eta });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getTracking, getEta };
