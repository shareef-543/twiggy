const crypto = require("node:crypto");
const prisma = require("../config/database");
const { AppError } = require("../middleware/errorHandler");
const {
  calculateDistanceKm,
  calculateDeliveryEta,
} = require("../utils/etaCalculator");
const { calculateOrderTotals } = require("../utils/money");
const {
  assertRestaurantOpen,
  requireCustomerConfirmation,
} = require("../utils/orderRules");
const { resolveDeliveryLocation } = require("../utils/deliveryLocations");

function createOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `TG-${stamp}-${random}`;
}

function ensureOwner(order, user) {
  if (user.role !== "ADMIN" && order.userId !== user.id) {
    throw new AppError("You can only access your own orders", 403);
  }
}

async function checkout(userId, input) {
  requireCustomerConfirmation(input.confirmed);
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { id: input.cartId },
      include: {
        restaurant: true,
        items: {
          include: { dish: { include: { restaurant: true } } },
          orderBy: { id: "asc" },
        },
      },
    });

    if (!cart || cart.userId !== userId || cart.status !== "active") {
      throw new AppError("Active cart not found", 404);
    }
    if (!cart.items.length) {
      throw new AppError("Cart is empty", 400);
    }
    const deliveryLocation = resolveDeliveryLocation(
      input.deliveryAddress,
      input.deliveryLatitude,
      input.deliveryLongitude,
      input.deliveryCity,
    );
    if (!deliveryLocation) {
      throw new AppError("Delivery location is not available", 400);
    }
    for (const item of cart.items) {
      assertRestaurantOpen(item.dish.restaurant);
    }

    const deliveryFee = Number(process.env.DELIVERY_FEE || 40);
    const totals = calculateOrderTotals(cart.items, deliveryFee);
    const preparationMinutes = Math.max(...cart.items.map((item) => item.dish.prepMinutes));
    const customer = {
      latitude: deliveryLocation.latitude,
      longitude: deliveryLocation.longitude,
    };
    const farthestRestaurant = cart.items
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
    const speedKmh = Number(process.env.TRAVEL_SPEED_KMH || 30);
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

    const order = await tx.order.create({
      data: {
        userId,
        restaurantId: cart.restaurantId,
        orderNumber: createOrderNumber(),
        subtotal: totals.subtotal,
        deliveryFee,
        totalAmount: totals.totalAmount,
        deliveryAddress: input.deliveryAddress,
        deliveryLatitude: deliveryLocation.latitude,
        deliveryLongitude: deliveryLocation.longitude,
        orderStatus: "pending",
        paymentStatus: "pending",
        estimatedDeliveryMinutes: eta.totalEtaMinutes,
      },
    });

    await tx.orderItem.createMany({
      data: cart.items.map((item) => ({
        orderId: order.id,
        dishId: item.dishId,
        restaurantId: item.dish.restaurantId,
        dishName: item.dish.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: Number(item.unitPrice) * item.quantity,
        specialInstructions: item.specialInstructions,
      })),
    });

    await tx.orderConfirmation.create({
      data: {
        orderId: order.id,
        userId,
        confirmationStatus: "pending",
        confirmationMessage: "Customer confirmation accepted at checkout",
      },
    });

    await tx.cart.update({
      where: { id: cart.id },
      data: { status: "ordered" },
    });

    return tx.order.findUnique({
      where: { id: order.id },
      include: {
        restaurant: true,
        items: {
          include: { dish: { include: { restaurant: true } } },
          orderBy: { id: "asc" },
        },
        confirmations: true,
      },
    });
  });
}

async function getById(id, user) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      restaurant: true,
      items: {
        include: { dish: { include: { restaurant: true } } },
        orderBy: { id: "asc" },
      },
      confirmations: { orderBy: { createdAt: "desc" } },
      tracking: { orderBy: { updatedAt: "desc" } },
    },
  });
  if (!order) {
    throw new AppError("Order not found", 404);
  }
  ensureOwner(order, user);
  return order;
}

async function listByUser(userId, user) {
  if (user.role !== "ADMIN" && user.id !== userId) {
    throw new AppError("You can only access your own orders", 403);
  }
  return prisma.order.findMany({
    where: { userId },
    include: {
      restaurant: true,
      items: {
        include: { dish: { include: { restaurant: true } } },
        orderBy: { id: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function confirm(id, user) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: {
        confirmations: {
          where: { confirmationStatus: "pending" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
    if (!order) {
      throw new AppError("Order not found", 404);
    }
    ensureOwner(order, user);
    if (order.orderStatus !== "pending" || !order.confirmations.length) {
      throw new AppError("Order cannot be confirmed", 409);
    }

    const now = new Date();
    await tx.orderConfirmation.update({
      where: { id: order.confirmations[0].id },
      data: {
        confirmationStatus: "approved",
        confirmationMessage: "Customer approved the order",
        confirmedAt: now,
      },
    });
    return tx.order.update({
      where: { id },
      data: {
        orderStatus: "confirmed",
        confirmedAt: now,
      },
      include: {
        restaurant: true,
        items: { include: { dish: { include: { restaurant: true } } } },
        confirmations: true,
      },
    });
  });
}

async function cancel(id, user) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: {
        confirmations: {
          where: { confirmationStatus: "pending" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
    if (!order) {
      throw new AppError("Order not found", 404);
    }
    ensureOwner(order, user);
    if (order.orderStatus === "delivered" || order.orderStatus === "cancelled") {
      throw new AppError("Order cannot be cancelled", 409);
    }

    await tx.order.update({
      where: { id },
      data: { orderStatus: "cancelled" },
    });
    if (order.confirmations.length) {
      await tx.orderConfirmation.update({
        where: { id: order.confirmations[0].id },
        data: {
          confirmationStatus: "rejected",
          confirmationMessage: "Customer cancelled the order",
          confirmedAt: new Date(),
        },
      });
    }
    return tx.order.findUnique({
      where: { id },
      include: {
        restaurant: true,
        items: { include: { dish: { include: { restaurant: true } } } },
        confirmations: true,
      },
    });
  });
}

module.exports = {
  checkout,
  getById,
  listByUser,
  confirm,
  cancel,
};
