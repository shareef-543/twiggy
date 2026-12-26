const express = require("express");
const intentController = require("../controllers/intentController");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.get("/", intentController.list);
router.get(
  "/:id",
  validate(schemas.idParam, "params"),
  intentController.getById,
);

module.exports = router;
