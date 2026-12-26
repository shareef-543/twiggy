function toCents(value) {
  const cents = Math.round(Number(value) * 100);
  if (!Number.isFinite(cents)) {
    throw new TypeError("Money value must be finite");
  }
  return cents;
}

function calculateOrderTotals(items, deliveryFee) {
  const subtotalCents = items.reduce(
    (sum, item) => sum + toCents(item.unitPrice) * item.quantity,
    0,
  );
  const deliveryFeeCents = toCents(deliveryFee);
  return {
    subtotal: subtotalCents / 100,
    deliveryFee: deliveryFeeCents / 100,
    totalAmount: (subtotalCents + deliveryFeeCents) / 100,
  };
}

module.exports = {
  toCents,
  calculateOrderTotals,
};
