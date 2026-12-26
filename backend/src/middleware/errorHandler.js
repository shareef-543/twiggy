class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: {
        message: error.message,
        details: error.details,
      },
    });
  }

  if (error?.code === "P2002") {
    return res.status(409).json({
      error: { message: "A record with these values already exists" },
    });
  }

  if (error?.code === "P2025") {
    return res.status(404).json({
      error: { message: "Record not found" },
    });
  }

  console.error(error);
  return res.status(500).json({
    error: { message: "Internal server error" },
  });
}

module.exports = {
  AppError,
  errorHandler,
};
