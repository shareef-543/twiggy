const express = require("express");
const userController = require("../controllers/userController");
const orderController = require("../controllers/orderController");
const { authenticate, authorizeSelfOrAdmin } = require("../middleware/auth");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.post(
  "/register",
  validate(schemas.register),
  userController.register,
);
router.post("/login", validate(schemas.login), userController.login);

router.get(
  "/:id/preferences",
  authenticate,
  validate(schemas.idParam, "params"),
  authorizeSelfOrAdmin,
  userController.getPreferences,
);
router.post(
  "/:id/preferences",
  authenticate,
  validate(schemas.idParam, "params"),
  authorizeSelfOrAdmin,
  validate(schemas.preference),
  userController.createPreference,
);
router.put(
  "/:id/preferences",
  authenticate,
  validate(schemas.idParam, "params"),
  authorizeSelfOrAdmin,
  validate(schemas.preferenceUpdate),
  userController.updatePreference,
);
router.get(
  "/:id/orders",
  authenticate,
  validate(schemas.idParam, "params"),
  authorizeSelfOrAdmin,
  orderController.listByUser,
);
router.get(
  "/:id",
  authenticate,
  validate(schemas.idParam, "params"),
  authorizeSelfOrAdmin,
  userController.getById,
);
router.put(
  "/:id",
  authenticate,
  validate(schemas.idParam, "params"),
  authorizeSelfOrAdmin,
  validate(schemas.updateUser),
  userController.update,
);

module.exports = router;
