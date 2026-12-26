const prisma = require("../config/database");
const { AppError } = require("../middleware/errorHandler");

async function list(req, res, next) {
  try {
    const intents = await prisma.customerIntent.findMany({
      orderBy: { id: "asc" },
    });
    return res.json({ intents });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const intent = await prisma.customerIntent.findUnique({
      where: { id: req.validated.params.id },
    });
    if (!intent) {
      throw new AppError("Intent not found", 404);
    }
    return res.json({ intent });
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, getById };
