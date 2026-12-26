const { z } = require("zod");
const { AppError } = require("./errorHandler");

function validate(schema, source = "body") {
  return (req, _res, next) => {
    const input = source === "params" ? req.params : source === "query" ? req.query : req.body;
    const result = schema.safeParse(input);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new AppError("Invalid request", 400, details));
    }
    req.validated = req.validated || {};
    req.validated[source] = result.data;
    return next();
  };
}

const schemas = {
  register: z.object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8).max(72),
    phone: z.string().trim().min(7).max(20).optional(),
    city: z.string().trim().min(1).max(100),
    deliveryAddress: z.string().trim().min(1).max(255).optional(),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
  }),
  login: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1).max(72),
  }),
  updateUser: z.object({
    name: z.string().trim().min(1).max(100).optional(),
    email: z.string().trim().email().toLowerCase().optional(),
    password: z.string().min(8).max(72).optional(),
    phone: z.string().trim().min(7).max(20).nullable().optional(),
    city: z.string().trim().min(1).max(100).optional(),
    deliveryAddress: z.string().trim().min(1).max(255).nullable().optional(),
    latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
    longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  }),
  preference: z.object({
    diet: z.enum(["veg", "egg", "nonveg"]),
    allergens: z.array(z.string().trim().min(1)).default([]),
    preferredCuisines: z.array(z.string().trim().min(1)).default([]),
    preferredSpiceLevel: z.coerce.number().int().min(1).max(5).optional(),
    jainFriendly: z.boolean().default(false),
    maxBudget: z.coerce.number().positive().optional(),
  }),
  preferenceUpdate: z.object({
    id: z.coerce.number().int().positive().optional(),
    diet: z.enum(["veg", "egg", "nonveg"]).optional(),
    allergens: z.array(z.string().trim().min(1)).optional(),
    preferredCuisines: z.array(z.string().trim().min(1)).optional(),
    preferredSpiceLevel: z.coerce.number().int().min(1).max(5).nullable().optional(),
    jainFriendly: z.boolean().optional(),
    maxBudget: z.coerce.number().positive().nullable().optional(),
  }).refine((value) => Object.keys(value).some((key) => key !== "id"), {
    message: "At least one preference field is required",
  }),
  idParam: z.object({ id: z.coerce.number().int().positive() }),
  itemIdParam: z.object({ itemId: z.coerce.number().int().positive() }),
  stringIdParam: z.object({ id: z.string().trim().min(1) }),
  userIdParam: z.object({ userId: z.coerce.number().int().positive() }),
  orderIdParam: z.object({ orderId: z.coerce.number().int().positive() }),
  cartAdd: z.object({
    restaurantId: z.string().trim().min(1),
    dishId: z.string().trim().min(1),
    quantity: z.coerce.number().int().positive().max(100),
    specialInstructions: z.string().trim().max(500).optional(),
  }),
  cartUpdate: z.object({
    itemId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().positive().max(100),
    specialInstructions: z.string().trim().max(500).nullable().optional(),
  }),
  checkout: z.object({
    cartId: z.coerce.number().int().positive(),
    deliveryAddress: z.string().trim().min(1).max(255),
    deliveryCity: z.enum([
      "All cities",
      "Bengaluru",
      "Mumbai",
      "Delhi",
      "Hyderabad",
      "Chennai",
      "Pune",
    ]),
    deliveryLatitude: z.coerce.number().min(-90).max(90),
    deliveryLongitude: z.coerce.number().min(-180).max(180),
    confirmed: z.literal(true),
  }),
  aiChat: z.object({
    prompt: z.string().trim().min(1).max(1000),
    city: z.enum([
      "All cities",
      "Bengaluru",
      "Mumbai",
      "Delhi",
      "Hyderabad",
      "Chennai",
      "Pune",
    ]).default("All cities"),
  }),
  restaurantList: z.object({
    city: z.string().trim().min(1).optional(),
    cuisine: z.string().trim().min(1).optional(),
    isOpen: z.enum(["true", "false"]).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  }),
  restaurantSearch: z.object({
    q: z.string().trim().min(1),
    city: z.string().trim().min(1).optional(),
  }),
  dishList: z.object({
    city: z.string().trim().min(1).optional(),
    restaurantId: z.string().trim().min(1).optional(),
    cuisine: z.string().trim().min(1).optional(),
    diet: z.enum(["vegetarian", "nonvegetarian", "veg", "egg", "nonveg"]).optional(),
    jainFriendly: z.enum(["true", "false"]).optional(),
    allergens: z.string().trim().optional(),
    spiceLevel: z.coerce.number().int().min(1).max(5).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().positive().optional(),
    rating: z.coerce.number().min(0).max(5).optional(),
    q: z.string().trim().min(1).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  }),
};

module.exports = {
  validate,
  schemas,
};
