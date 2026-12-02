import jwt from "jsonwebtoken";
import "dotenv/config";

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    const error = new Error("Access token missing");
    error.status = 401;
    return next(error);
  }

  try {
    res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    const error = new Error("Invalid or expired token");
    error.status = 403;
    next(error);
  }
};

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token) {
    try {
      res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      res.locals.user = null;
    }
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (!res.locals.user || res.locals.user.role !== "admin") {
    const error = new Error("Admin privileges required");
    error.status = 403;
    return next(error);
  }
  next();
};

export { authenticateToken, optionalAuth, isAdmin };
