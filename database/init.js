import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH ?? path.join(__dirname, "ravintola.db");

// Vain kehityksessä: aloita aina puhtaalta pöydältä.
if (fs.existsSync(dbPath)) {
  fs.rmSync(dbPath);
  console.log("Vanha tietokanta poistettu.");
}

// Import vasta poiston jälkeen, jotta yhteys avataan uuteen tiedostoon.
const { db } = await import("./index.js");
// Skeema on erillään JS-koodista: <repo>/database/schema.sql
const schemaPath = path.join(__dirname, "schema.sql");
const schema = fs.readFileSync(schemaPath, "utf8");
db.exec(schema);

const tables = db
  .prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  )
  .all();
const indexes = db
  .prepare(
    "SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'idx_%'",
  )
  .all();

console.log(
  `Skeema luotu: ${tables.length} taulua, ${indexes.length} indeksiä.`,
);
console.log(`Tiedosto: ${dbPath}`);
