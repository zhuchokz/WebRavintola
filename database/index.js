import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ympäristömuuttujat luetaan .env-tiedostosta: ensin nykyisestä hakemistosta
// (backend/, kun ajetaan npm-skriptiä), sitten backend/.env ja repon juuri.
dotenv.config({ quiet: true });
dotenv.config({
  path: path.join(__dirname, "..", "backend", ".env"),
  quiet: true,
});
dotenv.config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const DB_NAME = process.env.DB_NAME ?? "sushimania";

if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  throw new Error(
    `DB_NAME saa sisältää vain kirjaimia, numeroita ja alaviivoja: "${DB_NAME}"`,
  );
}

// Azure Database for MariaDB / MySQL vaatii TLS:n: aseta .env:iin DB_SSL=true.
const sslEnabled = ["1", "true", "yes"].includes(
  String(process.env.DB_SSL ?? "").toLowerCase(),
);

/** Yhteystiedot ilman pool-asetuksia. */
const connectionOptions = {
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  ...(sslEnabled ? { ssl: { minVersion: "TLSv1.2" } } : {}),
};

export const DB_CONFIG = { ...connectionOptions, database: DB_NAME };

/**
 * Yhteyspooli. Kaikki kyselyt ajetaan tämän kautta:
 *   const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
 */
export const pool = mysql.createPool({
  ...DB_CONFIG,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE ?? 10),
  queueLimit: 0,
  charset: "utf8mb4",
  timezone: "Z",
  // DECIMAL-sarakkeet palautetaan numeroina eikä merkkijonoina.
  decimalNumbers: true,
  // schema.sql ja menu-v1.sql sisältävät useita lauseita samassa tiedostossa.
  multipleStatements: true,
});

/**
 * Lyhyt apuri yhden kyselyn ajamiseen.
 * @param {string} sql SQL lause, esim. 'SELECT ... WHERE id = ?'
 * @param {unknown[]} [params] Kyselyn parametrit.
 * @returns {Promise<any>} Rivit (SELECT) tai tulosolio (INSERT/UPDATE/DELETE).
 */
export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

/**
 * Luo tietokannan, jos sitä ei vielä ole. Kutsutaan init.js:stä, jotta
 * ensimmäinen ajo onnistuu myös tyhjälle MariaDB-palvelimelle.
 */
export async function ensureDatabase() {
  const connection = await mysql.createConnection(connectionOptions);
  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await connection.end();
  }
}

/** Sulkee poolin, jotta skripti päättyy eikä jää odottamaan yhteyksiä. */
export async function closePool() {
  await pool.end();
}
