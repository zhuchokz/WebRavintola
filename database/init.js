import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DB_CONFIG, ensureDatabase, pool, closePool } from "./index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Luo tietokanta, jos sitä ei vielä ole (esim. ensimmäinen ajo omalla koneella).
await ensureDatabase();

// Skeema pudottaa ja luo taulut uudelleen: sama tiedosto toimii myös HeidiSQL:ssä.
const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
await pool.query(schema);

const [[tables]] = await pool.query(
  `SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = ?`,
  [DB_CONFIG.database],
);
const [[indexes]] = await pool.query(
  `SELECT COUNT(DISTINCT index_name) AS c FROM information_schema.statistics
   WHERE table_schema = ? AND index_name LIKE 'idx_%'`,
  [DB_CONFIG.database],
);

console.log("Skeema luotu:");
console.log(`  ${Number(tables.c)} taulua, ${Number(indexes.c)} indeksiä`);
console.log(
  `  Tietokanta: ${DB_CONFIG.database} (${DB_CONFIG.user}@${DB_CONFIG.host}:${DB_CONFIG.port})`,
);

await closePool();
