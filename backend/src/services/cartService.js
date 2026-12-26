const prisma = require("../config/database");
const { AppError } = require("../middleware/errorHandler");

async function recalculateCart(tx, cartId) {
  const aggregate = await tx.cartItem.aggregate({
    where: { cartId },
    _sum: { totalPrice: true },
  });
  const subtotal = aggregate._sum.totalPrice || 0;
  return tx.cart.update({
    where: { id: cartId },
    data: {
      subtotal,
      deliveryFee: 0,
      totalAmount: subtotal,
    },
  });
}

async function getByUserId(userId) {
  return prisma.cart.findFirst({
    where: { userId, status: "active" },
    include: {
      restaurant: true,
      items: {
        include: { dish: { include: { restaurant: true } } },
        orderBy: { id: "asc" },
      },
    },
  });
}

async function addItem(userId, input) {
  return prisma.$transaction(async (tx) => {
    const restaurant = await tx.restaurant.findUnique({
      where: { id: input.restaurantId },
    });
    if (!restaurant) {
      throw new AppError("Restaurant not found", 404);
    }
    if (!restaurant.isOpen) {
      throw new AppError("Restaurant is closed and cannot accept an order", 409);
    }

    const dish = await tx.dish.findUnique({ where: { id: input.dishId } });
    if (!dish) {
      throw new AppError("Dish not found", 404);
    }
    if (dish.restaurantId !== input.restaurantId) {
      throw new AppError("Dish does not belong to this restaurant", 400);
    }

    let cart = await tx.cart.findFirst({
      where: { userId, status: "active" },
      orderBy: { id: "asc" },
    });
    if (!cart) {
      cart = await tx.cart.create({
        data: { userId, restaurantId: input.restaurantId },
      });
    }

    await tx.cartItem.upsert({
      where: { cartId_dishId: { cartId: cart.id, dishId: dish.id } },
      create: {
        cartId: cart.id,
        dishId: dish.id,
        quantity: input.quantity,
        unitPrice: dish.price,
        totalPrice: Number(dish.price) * input.quantity,
        specialInstructions: input.specialInstructions,
      },
      update: {
        quantity: { increment: input.quantity },
        totalPrice: { increment: Number(dish.price) * input.quantity },
        specialInstructions: input.specialInstructions,
      },
    });

    await recalculateCart(tx, cart.id);
    return tx.cart.findUnique({
      where: { id: cart.id },
      include: {
        restaurant: true,
        items: {
          include: { dish: { include: { restaurant: true } } },
          orderBy: { id: "asc" },
        },
      },
    });
  });
}

async function updateItem(userId, input) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.cartItem.findUnique({
      where: { id: input.itemId },
      include: { cart: true },
    });
    if (!item || item.cart.userId !== userId) {
      throw new AppError("Cart item not found", 404);
    }

    await tx.cartItem.update({
      where: { id: item.id },
      data: {
        quantity: input.quantity,
        totalPrice: Number(item.unitPrice) * input.quantity,
        specialInstructions: input.specialInstructions,
      },
    });
    await recalculateCart(tx, item.cartId);
    return tx.cart.findUnique({
      where: { id: item.cartId },
      include: {
        restaurant: true,
        items: {
          include: { dish: { include: { restaurant: true } } },
          orderBy: { id: "asc" },
        },
      },
    });
  });
}

async function removeItem(userId, itemId) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });
    if (!item || item.cart.userId !== userId) {
      throw new AppError("Cart item not found", 404);
    }

    await tx.cartItem.delete({ where: { id: item.id } });
    await recalculateCart(tx, item.cartId);
    return tx.cart.findUnique({
      where: { id: item.cartId },
      include: {
        restaurant: true,
        items: {
          include: { dish: { include: { restaurant: true } } },
          orderBy: { id: "asc" },
        },
      },
    });
  });
}

async function clear(userId) {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findFirst({
      where: { userId, status: "active" },
      orderBy: { id: "asc" },
    });
    if (cart) {
      await tx.cart.delete({ where: { id: cart.id } });
    }
    return { cleared: Boolean(cart) };
  });
}

module.exports = {
  getByUserId,
  addItem,
  updateItem,
  removeItem,
  clear,
};
