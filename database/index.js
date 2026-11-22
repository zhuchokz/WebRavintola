import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Tietokantatiedoston polku. Voidaan ohittaa ympäristömuuttujalla DB_PATH. */
export const DB_PATH =
  process.env.DB_PATH ?? path.join(__dirname, "ravintola.db");

export const db = new DatabaseSync(DB_PATH);

// Vierasavaimet eivät ole SQLitessä oletuksena päällä.
db.exec("PRAGMA foreign_keys = ON");
db.exec("PRAGMA journal_mode = WAL");
