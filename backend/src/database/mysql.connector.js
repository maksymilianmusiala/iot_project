import mysql from "mysql2/promise";

let _pool;

export const initDatabase = async () => {
  _pool = mysql.createPool({
    host: process.env.DB_HOST || "mysql",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "system",
    password: process.env.DB_PASSWORD || "supersecret_system",
    database: process.env.DB_NAME || "iot_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const conn = await _pool.getConnection();
  console.log("MySQL connection established");
  conn.release();
};

export const getMeasurementData = async () => {
  const query = `
    SELECT 
      id,
      device,
      sensor,
      payload,
      received_at
    FROM measurements
    ORDER BY received_at DESC
  `;

  const [rows] = await _pool.execute(query);

  return rows;
};

export const addMeasurementData = async (payload) => {
  const data = {
    device: payload.device || "unknown_device",
    sensor: payload.sensor || "unknown_sensor",
    payload: payload.payload || payload,
    received_at: new Date(),
  };

  const query = `
    INSERT INTO measurements 
      (device, sensor, payload, received_at) 
    VALUES (?, ?, ?, ?)
  `;

  const [result] = await _pool.execute(query, [
    data.device,
    data.sensor,
    JSON.stringify(data.payload),
    data.received_at,
  ]);

  return {
    id: result.insertId,
    ...data,
  };
};