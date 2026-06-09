import cors from "cors";
import express from "express";
import iotRoutes from "./controller/iot.rest.js";
import adminRoutes from "./controller/admin.rest.js";
import logger from "./utils/logger.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  logger.info("Incoming request", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
  });

  next();
});

app.use("/api/v1/iot", iotRoutes);
app.use("/api/v1/admin", adminRoutes);

app.get("/api/v1/health", async (req, res) => {
  res.status(200).json({ status: "online" });
});

export default app;