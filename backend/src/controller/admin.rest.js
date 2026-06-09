import { Router } from "express";
import * as database from "../database/mysql.connector.js";
import logger from "../utils/logger.js";
import { requireAdminToken } from "../middleware/adminAuth.js";

const router = Router();

router.post("/seed", requireAdminToken, async (req, res) => {
  try {
    const count = req.body.count ? Number(req.body.count) : 50;

    if (Number.isNaN(count) || count <= 0 || count > 1000) {
      return res.status(400).json({
        status: "error",
        message: "Invalid count. Count must be a number between 1 and 1000.",
      });
    }

    const insertedRows = await database.seedMockMeasurementData(count);

    res.status(201).json({
      status: "ok",
      message: "Mock measurement data inserted",
      inserted: insertedRows.length,
    });
  } catch (error) {
    logger.error("POST /admin/seed error", {
      message: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      status: "error",
      message: "Failed to seed mock measurement data",
    });
  }
});

export default router;