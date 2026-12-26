const jwt = require("jsonwebtoken");
const { AppError } = require("./errorHandler");

function authenticate(req, _res, next) {
  const header = req.get("authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  try {
    const token = header.slice(7);
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }
}

function authorizeRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("Insufficient permissions", 403));
    }
    return next();
  };
}

function authorizeSelfOrAdmin(req, _res, next) {
  const paramId = Number(req.params.id ?? req.params.userId);
  if (req.user.role === "ADMIN" || req.user.id === paramId) {
    return next();
  }
  return next(new AppError("You can only access your own account", 403));
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" },
  );
}

module.exports = {
  authenticate,
  authorizeRoles,
  authorizeSelfOrAdmin,
  signToken,
};
