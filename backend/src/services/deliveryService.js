const prisma = require("../config/database");
const { AppError } = require("../middleware/errorHandler");
const { calculateDeliveryEta } = require("../utils/etaCalculator");

function ensureOwner(order, user) {
  if (user.role !== "ADMIN" && order.userId !== user.id) {
    throw new AppError("You can only access your own delivery information", 403);
  }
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
      items: { include: { dish: true } },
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
  const eta = calculateDeliveryEta(
    preparationMinutes,
    {
      latitude: Number(order.restaurant.lat),
      longitude: Number(order.restaurant.lng),
    },
    {
      latitude: Number(order.deliveryLatitude),
      longitude: Number(order.deliveryLongitude),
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
};
