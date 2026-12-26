const prisma = require("../config/database");
const { AppError } = require("../middleware/errorHandler");

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function getPromptTokens(prompt) {
  return String(prompt || "")
    .toLowerCase()
    .match(/[a-z]+/g)
    ?.filter((token) => token.length > 2) || [];
}

function rankCandidates(dishes, prompt, city) {
  const tokens = getPromptTokens(prompt);
  const cityFiltered = city && city !== "All cities"
    ? dishes.filter((dish) => dish.restaurant.city === city)
    : dishes;

  return cityFiltered
    .map((dish) => {
      const searchable = [
        dish.name,
        dish.restaurant.name,
        dish.restaurant.cuisine,
        dish.restaurant.city,
        dish.vegType,
        ...dish.allergens,
      ].join(" ").toLowerCase();
      const matchScore = tokens.reduce(
        (score, token) => score + (searchable.includes(token) ? 2 : 0),
        0,
      );
      return {
        dish,
        score: matchScore + Number(dish.rating),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 120)
    .map(({ dish }) => dish);
}

function parseGeminiResponse(payload) {
  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();
  if (!text) {
    throw new AppError("Gemini returned an empty response", 502);
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new AppError("Gemini returned an invalid response", 502);
  }
}

async function chat(prompt, city) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AppError("AI service is not configured", 503);
  }

  const dishes = await prisma.dish.findMany({
    include: { restaurant: true },
    orderBy: [{ rating: "desc" }, { id: "asc" }],
  });
  const candidates = rankCandidates(dishes, prompt, city);
  const candidatePayload = candidates.map((dish) => ({
    id: dish.id,
    name: dish.name,
    restaurantId: dish.restaurantId,
    restaurantName: dish.restaurant.name,
    city: dish.restaurant.city,
    cuisine: dish.restaurant.cuisine,
    vegType: dish.vegType,
    jainFriendly: dish.jainFriendly,
    spiceLevel: dish.spiceLevel,
    allergens: dish.allergens,
    price: Number(dish.price),
    prepMinutes: dish.prepMinutes,
    rating: Number(dish.rating),
  }));

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text:
            "You are Twiggy Genie, a helpful Indian food ordering assistant. " +
            "Recommend only dishes from the provided candidate JSON. " +
            "Return JSON only with keys reply and suggestedDishIds. " +
            "reply must be friendly and concise. suggestedDishIds must contain " +
            "up to 6 valid candidate IDs. Never invent dishes or IDs.",
        }],
      },
      contents: [{
        role: "user",
        parts: [{
          text:
            `Customer request: ${prompt}\n` +
            `Selected city: ${city || "All cities"}\n` +
            `Candidates: ${JSON.stringify(candidatePayload)}`,
        }],
      }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    throw new AppError(`Gemini request failed (${response.status})`, 502);
  }

  const payload = await response.json();
  const result = parseGeminiResponse(payload);
  const requestedIds = Array.isArray(result.suggestedDishIds)
    ? result.suggestedDishIds
    : [];
  const candidateById = new Map(candidates.map((dish) => [dish.id, dish]));
  const suggestions = requestedIds
    .filter((id) => typeof id === "string" && candidateById.has(id))
    .slice(0, 6)
    .map((id) => candidateById.get(id));

  return {
    reply: typeof result.reply === "string"
      ? result.reply
      : "Here are some dishes you may like.",
    suggestions,
  };
}

module.exports = { chat };
