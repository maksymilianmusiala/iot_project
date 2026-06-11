import { useEffect, useState } from "react";
import io from "socket.io-client";
import logger from "./utils/logger.js";

const SOCKET_URL = "http://localhost:3000";

const App = () => {
  const [connected, setConnected] = useState(false);
  const [measurements, setMeasurements] = useState([]);

  useEffect(() => {
    logger.info("Initializing WebSocket connection", {
      socketUrl: SOCKET_URL,
    });

    const webSocket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    webSocket.on("connect", () => {
      logger.info("WebSocket connected", {
        socketId: webSocket.id,
      });

      setConnected(true);
    });

    webSocket.on("disconnect", (reason) => {
      logger.warn("WebSocket disconnected", {
        reason,
      });

      setConnected(false);
    });

    webSocket.on("connect_error", (error) => {
      logger.error("WebSocket connection error", {
        message: error.message,
      });
    });

    webSocket.on("reconnect_attempt", (attempt) => {
      logger.warn("WebSocket reconnect attempt", {
        attempt,
      });
    });

    webSocket.on("measurement", (data) => {
      logger.info("Measurement received", {
        id: data.id,
        device: data.device,
        sensor: data.sensor,
        payload: data.payload,
        received_at: data.received_at,
      });

      setMeasurements((prev) => [data, ...prev].slice(0, 10));
    });

    return () => {
      logger.info("Closing WebSocket connection");
      webSocket.close();
    };
  }, []);

  return (
    <div>
      <h2>Measurements - Status: {connected ? "LIVE" : "DISCONNECTED"}</h2>

      <ul>
        {measurements.map((item, id) => (
          <li key={id}>
            {new Date(item.received_at).toLocaleTimeString()} device:{" "}
            {item.device} sensor: {item.sensor} payload:{" "}
            {JSON.stringify(item.payload)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default App;