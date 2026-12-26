const express = require("express");
const aiController = require("../controllers/aiController");
const { validate, schemas } = require("../middleware/validation");

const router = express.Router();

router.post("/chat", validate(schemas.aiChat), aiController.chat);

module.exports = router;
