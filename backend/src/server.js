import app from "./app.js";
import { initDatabase } from "./database/mysql.connector.js";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await initDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Backend running on: http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error("CRITICAL - Backend startup failed:", error.message);
    process.exit(1);
  }
};

startServer();