import { Router } from "express";
import * as database from "../database/mysql.connector.js";

const router = Router();

router.get("/data", async (req, res) => {
  try {
    const data = await database.getMeasurementData();

    res.status(200).json({
      status: "ok",
      data,
    });
  } catch (error) {
    console.error("GET /data error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to get measurement data",
    });
  }
});

router.post("/data", async (req, res) => {
  try {
    const data = await database.addMeasurementData(req.body);

    res.status(201).json({
      status: "ok",
      message: "Measurement saved",
      data,
    });
  } catch (error) {
    console.error("POST /data error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to save measurement data",
    });
  }
});

export default router;