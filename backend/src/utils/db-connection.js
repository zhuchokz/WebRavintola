import mysql from 'mysql2';
import 'dotenv/config';

/**
 * Shared MySQL/MariaDB connection pool (TLS enabled for cloud databases).
 * Configured from `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
  },
  waitForConnections: true,
  connectionLimit: 10,
});

/** Promise-based pool used by models (`query` / `execute` / `getConnection`). */
const promisePool = pool.promise();

/**
 * Close all pooled connections (useful in scripts/tests).
 * @returns {Promise<void>}
 */
const closePool = async () => {
  await promisePool.end();
};

export default promisePool;
export {closePool};
