const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const datasetDir = path.resolve(__dirname, "..", "..", "dataset");
const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(datasetDir, name), "utf8"));

test("dataset counts and IDs are preserved", () => {
  const restaurants = read("restaurants.json");
  const dishes = read("dishes.json");
  const intents = read("intents.json");

  assert.equal(restaurants.length, 120);
  assert.equal(dishes.length, 3000);
  assert.equal(intents.length, 40);
  assert.equal(new Set(restaurants.map((item) => item.id)).size, 120);
  assert.equal(new Set(dishes.map((item) => item.id)).size, 3000);
  assert.equal(restaurants[0].id, "R001");
  assert.equal(dishes[0].id, "D0001");
});

test("every dish references an existing restaurant", () => {
  const restaurants = read("restaurants.json");
  const dishes = read("dishes.json");
  const ids = new Set(restaurants.map((item) => item.id));
  assert.deepEqual(
    dishes.filter((dish) => !ids.has(dish.restaurant_id)).map((dish) => dish.id),
    [],
  );
});

test("source spice-level zero values are explicitly normalized", () => {
  const dishes = read("dishes.json");
  const zeroSpiceIds = dishes
    .filter((dish) => dish.spice_level === 0)
    .map((dish) => dish.id);
  assert.equal(zeroSpiceIds.length, 430);
  assert.ok(zeroSpiceIds.every((id) => /^D\d{4}$/.test(id)));
});
