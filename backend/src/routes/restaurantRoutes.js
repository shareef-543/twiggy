const express = require("express");
const restaurantController = require("../controllers/restaurantController");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.get("/search", validate(schemas.restaurantSearch, "query"), restaurantController.search);
router.get(
  "/:id/menu",
  validate(schemas.stringIdParam, "params"),
  restaurantController.getMenu,
);
router.get(
  "/:id",
  validate(schemas.stringIdParam, "params"),
  restaurantController.getById,
);
router.get("/", validate(schemas.restaurantList, "query"), restaurantController.list);

module.exports = router;
