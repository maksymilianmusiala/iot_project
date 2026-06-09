import app from "./app.js";
import { initDatabase } from "./database/mysql.connector.js";
import logger from "./utils/logger.js";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await initDatabase();

    app.listen(PORT, "0.0.0.0", () => {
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