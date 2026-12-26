const aiService = require("../services/aiService");

async function chat(req, res, next) {
  try {
    const result = await aiService.chat(
      req.validated.body.prompt,
      req.validated.body.city,
    );
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { chat };
