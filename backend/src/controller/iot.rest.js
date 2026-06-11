import { Router } from "express";
import * as database from "../database/mysql.connector.js";
import logger from "../utils/logger.js";
import { broadcastMeasurementData } from "./iot.socket.js";

const router = Router();

const isMeasurementPayloadValid = (body) => {
  return (
    body &&
    typeof body === "object" &&
    typeof body.device === "string" &&
    body.device.trim() !== "" &&
    typeof body.sensor === "string" &&
    body.sensor.trim() !== "" &&
    body.payload &&
    typeof body.payload === "object"
  );
};




router.get("/data/aggregate/hourly", async (req, res) => {
  try {
    const from = req.query.from || null;
    const to = req.query.to || null;

    if (from && Number.isNaN(Date.parse(from))) {
      return res.status(400).json({
        status: "error",
        message: "Invalid from date. Use ISO format, e.g. 2026-06-09T14:00:00Z.",
      });
    }

    if (to && Number.isNaN(Date.parse(to))) {
      return res.status(400).json({
        status: "error",
        message: "Invalid to date. Use ISO format, e.g. 2026-06-09T16:00:00Z.",
      });
    }

    if (from && to && new Date(from) > new Date(to)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid time range. Parameter from cannot be later than to.",
      });
    }

    const data = await database.getHourlyDistanceAggregation({
      from,
      to,
    });

    res.status(200).json({
      status: "ok",
      aggregation: "hourly",
      sensorValue: "distance",
      count: data.length,
      from,
      to,
      data,
    });
  } catch (error) {
    logger.error("GET /data/aggregate/hourly error", {
      message: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      status: "error",
      message: "Failed to aggregate measurement data",
    });
  }
});






router.get("/data", async (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 100;
    const sort = req.query.sort || "desc";
    const sortBy = req.query.sortBy || "received_at";

    const from = req.query.from || null;
    const to = req.query.to || null;

    if (Number.isNaN(limit) || limit <= 0 || limit > 1000) {
      return res.status(400).json({
        status: "error",
        message: "Invalid limit. Limit must be a number between 1 and 1000.",
      });
    }

    if (sort !== "asc" && sort !== "desc") {
      return res.status(400).json({
        status: "error",
        message: "Invalid sort. Allowed values: asc, desc.",
      });
    }

    if (sortBy !== "received_at" && sortBy !== "distance" && sortBy !== "id") {
      return res.status(400).json({
        status: "error",
        message: "Invalid sortBy. Allowed values: received_at, distance, id.",
      });
    }

    if (from && Number.isNaN(Date.parse(from))) {
      return res.status(400).json({
        status: "error",
        message: "Invalid from date. Use ISO format, e.g. 2026-06-09T14:45:00Z.",
      });
    }

    if (to && Number.isNaN(Date.parse(to))) {
      return res.status(400).json({
        status: "error",
        message: "Invalid to date. Use ISO format, e.g. 2026-06-09T14:46:00Z.",
      });
    }

    if (from && to && new Date(from) > new Date(to)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid time range. Parameter from cannot be later than to.",
      });
    }

    const data = await database.getMeasurementData({
      limit,
      sort,
      sortBy,
      from,
      to,
    });

    res.status(200).json({
      status: "ok",
      count: data.length,
      limit,
      sort,
      sortBy,
      from,
      to,
      data,
    });
  } catch (error) {
    logger.error("GET /data error", {
      message: error.message,
      stack: error.stack,
    });

    res.status(500).json({
      status: "error",
      message: "Failed to get measurement data",
    });
  }
});


router.post("/data", async (req, res) => {
  try {
    if (!isMeasurementPayloadValid(req.body)) {
      logger.warn("Invalid measurement payload", {
        body: req.body,
      });

      return res.status(400).json({
        status: "error",
        message: "Invalid measurement payload. Required fields: device, sensor, payload.",
      });
    }

    const data = await database.addMeasurementData(req.body);

    broadcastMeasurementData(data);

    logger.info("Measurement saved", {
      id: data.id,
      device: data.device,
      sensor: data.sensor,
    });

    res.status(201).json({
      status: "ok",
      message: "Measurement saved",
      data,
    });
  } catch (error) {
    logger.error("POST /data error", {
      message: error.message,
      stack: error.stack,
      body: req.body,
    });

    res.status(500).json({
      status: "error",
      message: "Failed to save measurement data",
    });
  }
});

export default router;