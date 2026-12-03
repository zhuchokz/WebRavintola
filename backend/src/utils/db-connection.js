import mysql from 'mysql2';
import 'dotenv/config';

// Creating a pool to connect to MySQL database
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Creating a promise of a connection pool
const promisePool = pool.promise();

// Close the pool
const closePool = async () => {
  await promisePool.end();
};

export default promisePool;
export {closePool};
