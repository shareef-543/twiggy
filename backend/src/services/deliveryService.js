const prisma = require("../config/database");
const { AppError } = require("../middleware/errorHandler");
const {
  calculateDistanceKm,
  calculateDeliveryEta,
} = require("../utils/etaCalculator");
const { DELIVERY_LOCATIONS } = require("../utils/deliveryLocations");

function ensureOwner(order, user) {
  if (user.role !== "ADMIN" && order.userId !== user.id) {
    throw new AppError("You can only access your own delivery information", 403);
  }
}

function listLocations() {
  return DELIVERY_LOCATIONS;
}

async function getTracking(orderId, user) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      tracking: { orderBy: { updatedAt: "desc" }, take: 1 },
    },
  });
  if (!order) {
    throw new AppError("Order not found", 404);
  }
  ensureOwner(order, user);
  if (!order.tracking.length) {
    throw new AppError("No delivery tracking information is available", 404);
  }
  return order.tracking[0];
}

async function getEta(orderId, user) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      restaurant: true,
      items: { include: { dish: { include: { restaurant: true } } } },
    },
  });
  if (!order) {
    throw new AppError("Order not found", 404);
  }
  ensureOwner(order, user);
  if (!order.items.length) {
    throw new AppError("Order has no items", 400);
  }

  const preparationMinutes = Math.max(...order.items.map((item) => item.dish.prepMinutes));
  const speedKmh = Number(process.env.TRAVEL_SPEED_KMH || 30);
  const customer = {
    latitude: Number(order.deliveryLatitude),
    longitude: Number(order.deliveryLongitude),
  };
  const farthestRestaurant = order.items
    .map((item) => item.dish.restaurant)
    .reduce((farthest, restaurant) => {
      const distance = calculateDistanceKm(
        {
          latitude: Number(restaurant.lat),
          longitude: Number(restaurant.lng),
        },
        customer,
      );
      const farthestDistance = calculateDistanceKm(
        {
          latitude: Number(farthest.lat),
          longitude: Number(farthest.lng),
        },
        customer,
      );
      return distance > farthestDistance ? restaurant : farthest;
    });
  const eta = calculateDeliveryEta(
    preparationMinutes,
    {
      latitude: Number(farthestRestaurant.lat),
      longitude: Number(farthestRestaurant.lng),
    },
    {
      latitude: customer.latitude,
      longitude: customer.longitude,
    },
    speedKmh,
  );
  const estimatedArrival = new Date(order.createdAt.getTime() + eta.totalEtaMinutes * 60 * 1000);

  return {
    orderId,
    ...eta,
    speedKmh,
    estimatedArrival,
  };
}

module.exports = {
  getTracking,
  getEta,
  listLocations,
};
