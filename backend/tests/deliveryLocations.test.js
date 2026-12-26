const test = require("node:test");
const assert = require("node:assert/strict");
const {
  resolveDeliveryLocation,
} = require("../src/utils/deliveryLocations");

test("resolves an available delivery location", () => {
  const location = resolveDeliveryLocation(
    "Indiranagar, Bengaluru",
    12.9784,
    77.6408,
    "Bengaluru",
  );
  assert.equal(location.city, "Bengaluru");
  assert.equal(location.deliveryFee, 40);
});

test("rejects a custom delivery location", () => {
  assert.equal(
    resolveDeliveryLocation(
      "My Custom Street, Bengaluru",
      12.9784,
      77.6408,
      "Bengaluru",
    ),
    null,
  );
});

test("rejects a location from another selected city", () => {
  assert.equal(
    resolveDeliveryLocation(
      "Indiranagar, Bengaluru",
      12.9784,
      77.6408,
      "Mumbai",
    ),
    null,
  );
});
