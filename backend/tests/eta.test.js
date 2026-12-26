const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateDistanceKm,
  calculateTravelMinutes,
  calculateDeliveryEta,
} = require("../src/utils/etaCalculator");

test("Haversine distance handles a one-degree latitude difference", () => {
  const distance = calculateDistanceKm(
    { latitude: 0, longitude: 0 },
    { latitude: 1, longitude: 0 },
  );
  assert.ok(Math.abs(distance - 111.1949) < 0.01);
});

test("travel time is rounded up", () => {
  assert.equal(calculateTravelMinutes(10, 30), 20);
  assert.equal(calculateTravelMinutes(1, 30), 2);
});

test("delivery ETA adds preparation and travel time", () => {
  const eta = calculateDeliveryEta(
    20,
    { latitude: 12.9716, longitude: 77.5946 },
    { latitude: 12.9816, longitude: 77.5946 },
    30,
  );
  assert.equal(eta.preparationMinutes, 20);
  assert.equal(eta.totalEtaMinutes, eta.travelMinutes + 20);
});
