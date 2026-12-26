const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateOrderTotals } = require("../src/utils/money");

test("cart and order totals use integer cents", () => {
  const totals = calculateOrderTotals(
    [
      { unitPrice: "10.10", quantity: 2 },
      { unitPrice: "5.25", quantity: 3 },
    ],
    "40",
  );
  assert.deepEqual(totals, {
    subtotal: 35.95,
    deliveryFee: 40,
    totalAmount: 75.95,
  });
});
