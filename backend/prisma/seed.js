const path = require("node:path");
const fs = require("node:fs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const datasetDir = path.resolve(__dirname, "..", "..", "dataset");

function readJson(filename) {
  const filePath = path.join(datasetDir, filename);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function assert(condition, recordId, message) {
  if (!condition) {
    throw new Error(`[${recordId}] ${message}`);
  }
}

function validateRestaurant(record) {
  assert(record && typeof record === "object", "unknown", "Restaurant record must be an object");
  assert(typeof record.id === "string" && /^R\d{3}$/.test(record.id), record.id, "Invalid restaurant ID");
  assert(typeof record.name === "string", record.id, "name is required");
  assert(typeof record.city === "string", record.id, "city is required");
  assert(typeof record.cuisine === "string", record.id, "cuisine is required");
  assert(typeof record.description === "string", record.id, "description is required");
  assert(Number.isFinite(record.lat) && record.lat >= -90 && record.lat <= 90, record.id, "lat is invalid");
  assert(Number.isFinite(record.lng) && record.lng >= -180 && record.lng <= 180, record.id, "lng is invalid");
  assert(Number.isFinite(record.rating) && record.rating >= 0 && record.rating <= 5, record.id, "rating must be 0-5");
  assert(typeof record.open_hours === "string", record.id, "open_hours is required");
  assert(typeof record.is_open === "boolean", record.id, "is_open must be boolean");
  assert(Number.isInteger(record.price_band) && record.price_band >= 1 && record.price_band <= 4, record.id, "price_band must be 1-4");
}

function validateDish(record, restaurantIds, normalizedSpiceIds) {
  assert(record && typeof record === "object", "unknown", "Dish record must be an object");
  assert(typeof record.id === "string" && /^D\d{4}$/.test(record.id), record.id, "Invalid dish ID");
  assert(restaurantIds.has(record.restaurant_id), record.id, `restaurant_id ${record.restaurant_id} does not exist`);
  assert(typeof record.name === "string", record.id, "name is required");
  assert(["veg", "egg", "nonveg"].includes(record.veg_type), record.id, "veg_type is invalid");
  assert(typeof record.jain_friendly === "boolean", record.id, "jain_friendly must be boolean");
  assert(Number.isInteger(record.spice_level) && record.spice_level >= 0 && record.spice_level <= 5, record.id, "spice_level must be 0-5");
  assert(Array.isArray(record.allergens) && record.allergens.every((value) => typeof value === "string"), record.id, "allergens must be an array of strings");
  assert(Number.isFinite(record.price) && record.price > 0, record.id, "price must be greater than zero");
  assert(Number.isInteger(record.prep_minutes) && record.prep_minutes > 0, record.id, "prep_minutes must be positive");
  assert(Number.isFinite(record.rating) && record.rating >= 0 && record.rating <= 5, record.id, "rating must be 0-5");

  if (record.spice_level === 0) {
    normalizedSpiceIds.push(record.id);
  }
}

function validateIntent(record) {
  assert(record && typeof record === "object", "unknown", "Intent record must be an object");
  assert(Number.isInteger(record.id), record.id, "Intent id must be an integer");
  assert(record.profile && typeof record.profile === "object" && !Array.isArray(record.profile), record.id, "profile must be a JSON object");
  assert(typeof record.text === "string", record.id, "text is required");
  assert(record.expect && typeof record.expect === "object" && !Array.isArray(record.expect), record.id, "expect must be a JSON object");
}

function ensureUnique(records, label) {
  const seen = new Set();
  for (const record of records) {
    assert(!seen.has(record.id), record.id, `Duplicate ${label} ID`);
    seen.add(record.id);
  }
}

async function main() {
  const restaurants = readJson("restaurants.json");
  const dishes = readJson("dishes.json");
  const intents = readJson("intents.json");

  assert(restaurants.length === 120, "dataset", "Expected 120 restaurants");
  assert(dishes.length === 3000, "dataset", "Expected 3000 dishes");
  assert(intents.length === 40, "dataset", "Expected 40 intents");

  ensureUnique(restaurants, "restaurant");
  ensureUnique(dishes, "dish");
  ensureUnique(intents, "intent");

  restaurants.forEach(validateRestaurant);
  const restaurantIds = new Set(restaurants.map((record) => record.id));
  const normalizedSpiceIds = [];
  dishes.forEach((record) => validateDish(record, restaurantIds, normalizedSpiceIds));
  intents.forEach(validateIntent);

  for (const id of normalizedSpiceIds) {
    console.warn(`[${id}] source spice_level 0 normalized to 1 for database validation`);
  }

  await prisma.$transaction(
    async (tx) => {
      for (const restaurant of restaurants) {
        await tx.restaurant.upsert({
          where: { id: restaurant.id },
          create: {
            id: restaurant.id,
            name: restaurant.name,
            city: restaurant.city,
            cuisine: restaurant.cuisine,
            description: restaurant.description,
            lat: restaurant.lat,
            lng: restaurant.lng,
            rating: restaurant.rating,
            openHours: restaurant.open_hours,
            isOpen: restaurant.is_open,
            priceBand: restaurant.price_band,
          },
          update: {
            name: restaurant.name,
            city: restaurant.city,
            cuisine: restaurant.cuisine,
            description: restaurant.description,
            lat: restaurant.lat,
            lng: restaurant.lng,
            rating: restaurant.rating,
            openHours: restaurant.open_hours,
            isOpen: restaurant.is_open,
            priceBand: restaurant.price_band,
          },
        });
      }

      for (const dish of dishes) {
        await tx.dish.upsert({
          where: { id: dish.id },
          create: {
            id: dish.id,
            restaurantId: dish.restaurant_id,
            name: dish.name,
            vegType: dish.veg_type,
            jainFriendly: dish.jain_friendly,
            spiceLevel: dish.spice_level === 0 ? 1 : dish.spice_level,
            allergens: dish.allergens,
            price: dish.price,
            prepMinutes: dish.prep_minutes,
            rating: dish.rating,
          },
          update: {
            restaurantId: dish.restaurant_id,
            name: dish.name,
            vegType: dish.veg_type,
            jainFriendly: dish.jain_friendly,
            spiceLevel: dish.spice_level === 0 ? 1 : dish.spice_level,
            allergens: dish.allergens,
            price: dish.price,
            prepMinutes: dish.prep_minutes,
            rating: dish.rating,
          },
        });
      }

      for (const intent of intents) {
        await tx.customerIntent.upsert({
          where: { id: intent.id },
          create: {
            id: intent.id,
            profile: intent.profile,
            text: intent.text,
            expect: intent.expect,
          },
          update: {
            profile: intent.profile,
            text: intent.text,
            expect: intent.expect,
          },
        });
      }
    },
    { timeout: 120_000, maxWait: 10_000 },
  );

  const counts = await Promise.all([
    prisma.restaurant.count(),
    prisma.dish.count(),
    prisma.customerIntent.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        restaurantsImported: counts[0],
        dishesImported: counts[1],
        intentsImported: counts[2],
        normalizedSpiceLevelZero: normalizedSpiceIds.length,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
