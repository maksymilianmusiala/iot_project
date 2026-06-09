import logger from "../utils/logger.js";

export const requireAdminToken = (req, res, next) => {
  const token = req.header("x-admin-token");

  if (!process.env.ADMIN_TOKEN) {
    logger.error("ADMIN_TOKEN is not configured");

    return res.status(500).json({
      status: "error",
      message: "Admin authentication is not configured",
    });
  }

  if (!token || token !== process.env.ADMIN_TOKEN) {
    logger.warn("Unauthorized admin request", {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
    });

    return res.status(401).json({
      status: "error",
      message: "Unauthorized",
    });
  }

  next();
};