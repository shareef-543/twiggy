const { AppError } = require("../middleware/errorHandler");

function assertRestaurantOpen(restaurant) {
  if (!restaurant?.isOpen) {
    throw new AppError("Restaurant is closed and cannot accept an order", 409);
  }
}

function requireCustomerConfirmation(confirmed) {
  if (confirmed !== true) {
    throw new AppError("Customer confirmation is required before checkout", 400);
  }
}

module.exports = {
  assertRestaurantOpen,
  requireCustomerConfirmation,
};
