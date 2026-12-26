const express = require("express");
const cartController = require("../controllers/cartController");
const { authenticate, authorizeSelfOrAdmin } = require("../middleware/auth");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.get(
  "/:userId",
  authenticate,
  validate(schemas.userIdParam, "params"),
  authorizeSelfOrAdmin,
  cartController.get,
);
router.post("/add", authenticate, validate(schemas.cartAdd), cartController.add);
router.put("/update", authenticate, validate(schemas.cartUpdate), cartController.update);
router.delete(
  "/remove/:itemId",
  authenticate,
  validate(schemas.itemIdParam, "params"),
  cartController.remove,
);
router.delete(
  "/clear/:userId",
  authenticate,
  validate(schemas.userIdParam, "params"),
  authorizeSelfOrAdmin,
  cartController.clear,
);

module.exports = router;
