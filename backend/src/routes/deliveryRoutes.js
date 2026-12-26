const express = require("express");
const deliveryController = require("../controllers/deliveryController");
const { authenticate } = require("../middleware/auth");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.get("/locations", deliveryController.getLocations);
router.get(
  "/:orderId",
  authenticate,
  validate(schemas.orderIdParam, "params"),
  deliveryController.getTracking,
);
router.get(
  "/:orderId/eta",
  authenticate,
  validate(schemas.orderIdParam, "params"),
  deliveryController.getEta,
);

module.exports = router;
