const express = require("express");
const dishController = require("../controllers/dishController");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.get("/search", validate(schemas.dishList, "query"), dishController.search);
router.get("/filter", validate(schemas.dishList, "query"), dishController.filter);
router.get(
  "/:id",
  validate(schemas.stringIdParam, "params"),
  dishController.getById,
);
router.get("/", validate(schemas.dishList, "query"), dishController.list);

module.exports = router;
