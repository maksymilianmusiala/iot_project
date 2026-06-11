import { Server } from "socket.io";
import logger from "../utils/logger.js";

let io;

export const initWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    logger.info("Frontend connected via WebSocket", {
      socketId: socket.id,
    });

    socket.on("disconnect", () => {
      logger.info("Frontend disconnected from WebSocket", {
        socketId: socket.id,
      });
    });
  });
};

export const broadcastMeasurementData = (measurement) => {
  if (!io) {
    logger.warn("WebSocket server is not initialized");
    return;
  }

  io.emit("measurement", measurement);

  logger.info("Measurement broadcasted to frontend", {
    id: measurement.id,
    device: measurement.device,
    sensor: measurement.sensor,
  });
};