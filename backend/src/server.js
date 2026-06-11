import http from "http";
import app from "./app.js";
import { initDatabase } from "./database/mysql.connector.js";
import { initWebSocket } from "./controller/iot.socket.js";
import logger from "./utils/logger.js";

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

const startServer = async () => {
  try {
    await initDatabase();

    initWebSocket(server);

    server.listen(PORT, "0.0.0.0", () => {
      logger.info("Backend started", {
        url: `http://0.0.0.0:${PORT}`,
        port: PORT,
      });
    });
  } catch (error) {
    logger.error("CRITICAL - Backend startup failed", {
      message: error.message,
      stack: error.stack,
    });

    process.exit(1);
  }
};

startServer();