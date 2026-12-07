
import pg from 'pg';
const { Pool } = pg;

process.loadEnvFile();

export const pool = new Pool({
  connectionString:process.env.DATABASE_URL
})

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS telemetry (
      id SERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      temperature REAL NOT NULL,
      humidity REAL NOT NULL,
      battery_percent SMALLINT
    );
  `);
}

export async function addRecord(payload) {
  const {
    temperature,
    humidity,
    battery_percent = null,
  } = payload;

  const res = await pool.query(
    `WITH inserted AS (
       INSERT INTO telemetry (temperature, humidity, battery_percent)
       VALUES ($1, $2, $3)
       RETURNING id
     )
     SELECT COUNT(*)::int AS total FROM telemetry;`,
    [temperature, humidity, battery_percent]
  );

  return res.rows[0].total;
}

export async function getAllRecords() {
  const res = await pool.query(`
    SELECT id, created_at, temperature, humidity, battery_percent
    FROM telemetry
    ORDER BY id DESC
    LIMIT 50;
  `);

  return res.rows.map((row) => ({
    id: row.id,
    timestamp: row.created_at.toISOString(),
    payload: {
      temperature: row.temperature,
      humidity: row.humidity,
      ...(row.battery_percent !== null && { battery_percent: row.battery_percent }),
    },
  }));
}

export async function clearRecords() {
  await pool.query('TRUNCATE TABLE telemetry RESTART IDENTITY;');
}

