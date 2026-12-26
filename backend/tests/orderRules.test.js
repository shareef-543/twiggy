const test = require("node:test");
const assert = require("node:assert/strict");
const {
  assertRestaurantOpen,
  requireCustomerConfirmation,
} = require("../src/utils/orderRules");

test("closed restaurants cannot accept orders", () => {
  assert.throws(
    () => assertRestaurantOpen({ isOpen: false }),
    (error) => error.statusCode === 409,
  );
});

test("customer confirmation is required", () => {
  assert.throws(
    () => requireCustomerConfirmation(false),
    (error) => error.statusCode === 400,
  );
  assert.doesNotThrow(() => requireCustomerConfirmation(true));
});
