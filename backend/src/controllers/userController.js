const bcrypt = require("bcryptjs");
const prisma = require("../config/database");
const { signToken } = require("../middleware/auth");
const { AppError } = require("../middleware/errorHandler");

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  city: true,
  deliveryAddress: true,
  latitude: true,
  longitude: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

async function register(req, res, next) {
  try {
    const input = req.validated.body;
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        phone: input.phone,
        city: input.city,
        deliveryAddress: input.deliveryAddress,
        latitude: input.latitude,
        longitude: input.longitude,
      },
      select: safeUserSelect,
    });
    return res.status(201).json({ user, token: signToken(user) });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const input = req.validated.body;
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new AppError("Invalid email or password", 401);
    }
    const safeUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: safeUserSelect,
    });
    return res.json({ user: safeUser, token: signToken(safeUser) });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.validated.params.id },
      select: safeUserSelect,
    });
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const input = req.validated.body;
    const data = { ...input };
    if (input.password) {
      data.passwordHash = await bcrypt.hash(input.password, 12);
      delete data.password;
    }
    const user = await prisma.user.update({
      where: { id: req.validated.params.id },
      data,
      select: safeUserSelect,
    });
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

async function getPreferences(req, res, next) {
  try {
    const preferences = await prisma.userPreference.findMany({
      where: { userId: req.validated.params.id },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ preferences });
  } catch (error) {
    return next(error);
  }
}

async function createPreference(req, res, next) {
  try {
    const preference = await prisma.userPreference.create({
      data: {
        userId: req.validated.params.id,
        ...req.validated.body,
      },
    });
    return res.status(201).json({ preference });
  } catch (error) {
    return next(error);
  }
}

async function updatePreference(req, res, next) {
  try {
    const input = req.validated.body;
    const { id: preferenceId, ...data } = input;
    let preference;
    if (preferenceId) {
      preference = await prisma.userPreference.findFirst({
        where: { id: preferenceId, userId: req.validated.params.id },
      });
    } else {
      preference = await prisma.userPreference.findFirst({
        where: { userId: req.validated.params.id },
        orderBy: { createdAt: "desc" },
      });
    }
    if (!preference) {
      throw new AppError("Preference not found", 404);
    }
    preference = await prisma.userPreference.update({
      where: { id: preference.id },
      data,
    });
    return res.json({ preference });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getById,
  update,
  getPreferences,
  createPreference,
  updatePreference,
};
