import mysql from "mysql2/promise";
import logger from "../utils/logger.js";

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

  logger.info("MySQL connection established", {
    host: process.env.DB_HOST || "mysql",
    database: process.env.DB_NAME || "iot_db",
  });

  conn.release();
};


const toMySqlDateTime = (isoDate) => {
  return new Date(isoDate).toISOString().slice(0, 19).replace("T", " ");
};




export const getHourlyDistanceAggregation = async ({
  from = null,
  to = null,
} = {}) => {
  const whereConditions = [];
  const queryParams = [];

  if (from) {
    whereConditions.push("received_at >= ?");
    queryParams.push(toMySqlDateTime(from));
  }

  if (to) {
    whereConditions.push("received_at <= ?");
    queryParams.push(toMySqlDateTime(to));
  }

  const whereClause =
    whereConditions.length > 0
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";

  const query = `
    SELECT
      DATE_FORMAT(received_at, '%Y-%m-%d %H:00:00') AS hour,
      ROUND(
        AVG(
          CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.distance')) AS DECIMAL(10,2))
        ),
        2
      ) AS average_distance,
      MIN(
        CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.distance')) AS DECIMAL(10,2))
      ) AS min_distance,
      MAX(
        CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.distance')) AS DECIMAL(10,2))
      ) AS max_distance,
      COUNT(*) AS measurements_count
    FROM measurements
    ${whereClause}
    GROUP BY hour
    ORDER BY hour ASC
  `;

  const [rows] = await _pool.execute(query, queryParams);

  return rows;
};





export const getMeasurementData = async ({
  limit = 100,
  sort = "desc",
  sortBy = "received_at",
  from = null,
  to = null,
} = {}) => {
  const safeLimit = Number(limit);
  const safeSort = sort === "asc" ? "ASC" : "DESC";

  let orderByColumn = "received_at";

  if (sortBy === "id") {
    orderByColumn = "id";
  }

  if (sortBy === "received_at") {
    orderByColumn = "received_at";
  }

  if (sortBy === "distance") {
    orderByColumn =
      "CAST(JSON_UNQUOTE(JSON_EXTRACT(payload, '$.distance')) AS DECIMAL(10,2))";
  }

  const whereConditions = [];
  const queryParams = [];

  if (from) {
    whereConditions.push("received_at >= ?");
    queryParams.push(toMySqlDateTime(from));
  }

  if (to) {
    whereConditions.push("received_at <= ?");
    queryParams.push(toMySqlDateTime(to));
  }

  const whereClause =
    whereConditions.length > 0
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";

  const query = `
    SELECT 
      id,
      device,
      sensor,
      payload,
      received_at
    FROM measurements
    ${whereClause}
    ORDER BY ${orderByColumn} ${safeSort}
    LIMIT ${safeLimit}
  `;

  const [rows] = await _pool.execute(query, queryParams);

  return rows;
};



export const addMeasurementData = async (payload) => {
  const data = {
    device: payload.device,
    sensor: payload.sensor,
    payload: payload.payload,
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

  logger.info("Measurement inserted into database", {
    id: result.insertId,
    device: data.device,
    sensor: data.sensor,
  });

  return {
    id: result.insertId,
    ...data,
  };
};




export const seedMockMeasurementData = async (count = 50) => {
  const safeCount = Number(count);

  const insertQuery = `
    INSERT INTO measurements
      (device, sensor, payload, received_at)
    VALUES (?, ?, ?, ?)
  `;

  const insertedRows = [];

  for (let i = 0; i < safeCount; i++) {
    const distance = Math.floor(Math.random() * 250) + 2;

    const receivedAt = new Date();
    receivedAt.setMinutes(receivedAt.getMinutes() - i * 5);

    const measurement = {
      device: "esp32_mock",
      sensor: "hc_sr04",
      payload: {
        distance,
      },
      received_at: receivedAt,
    };

    const [result] = await _pool.execute(insertQuery, [
      measurement.device,
      measurement.sensor,
      JSON.stringify(measurement.payload),
      measurement.received_at,
    ]);

    insertedRows.push({
      id: result.insertId,
      ...measurement,
    });
  }

  logger.info("Mock measurement data seeded", {
    inserted: insertedRows.length,
  });

  return insertedRows;
};


export const purgeMeasurementData = async () => {
  const countQuery = `
    SELECT COUNT(*) AS count
    FROM measurements
  `;

  const deleteQuery = `
    DELETE FROM measurements
  `;

  const [countRows] = await _pool.execute(countQuery);
  const recordsCount = countRows[0].count;

  await _pool.execute(deleteQuery);

  logger.warn("All measurement data purged", {
    deleted: recordsCount,
  });

  return {
    deleted: recordsCount,
  };
};