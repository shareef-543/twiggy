const test = require("node:test");
const assert = require("node:assert/strict");
const { buildWhere } = require("../src/services/dishService");

test("allergen filtering excludes dishes containing any selected allergen", () => {
  const where = buildWhere({ allergens: ["peanut", "dairy"] });
  assert.deepEqual(where.NOT, {
    allergens: { hasSome: ["peanut", "dairy"] },
  });
});
