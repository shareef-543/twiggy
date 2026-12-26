const express = require("express");
const orderController = require("../controllers/orderController");
const { authenticate } = require("../middleware/auth");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.post(
  "/checkout",
  authenticate,
  validate(schemas.checkout),
  orderController.checkout,
);
router.get(
  "/:id",
  authenticate,
  validate(schemas.idParam, "params"),
  orderController.getById,
);
router.post(
  "/:id/confirm",
  authenticate,
  validate(schemas.idParam, "params"),
  orderController.confirm,
);
router.post(
  "/:id/cancel",
  authenticate,
  validate(schemas.idParam, "params"),
  orderController.cancel,
);

module.exports = router;
