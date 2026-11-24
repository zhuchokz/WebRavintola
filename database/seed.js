import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./index.js";
import { hashPassword } from "./password.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Tyhjennys lapsista vanhempiin.
db.exec(`
  DELETE FROM order_items;
  DELETE FROM orders;
  DELETE FROM menu_items;
  DELETE FROM users;
`);

// Ruokalista tulee yhdestä tiedostosta, jotta seed ja käsin ajo antavat saman datan.
db.exec(fs.readFileSync(path.join(__dirname, "menu-v1.sql"), "utf8"));

const itemId = (name) => {
  const row = db.prepare("SELECT id FROM menu_items WHERE name = ?").get(name);
  if (!row) throw new Error(`Annos puuttuu ruokalistalta: ${name}`);
  return row.id;
};

const adminEmail = "admin@sushimania.fi";
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "VaihdaTama123";
db.prepare(
  "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
).run("Ylläpito", adminEmail, hashPassword(adminPassword), "admin");
db.prepare(
  "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
).run(
  "Testi Asiakas",
  "asiakas@example.fi",
  hashPassword("Asiakas123"),
  "customer",
);

// Yksi esimerkkitilaus, jotta admin-näkymällä on dataa ja snapshot-testi on mahdollinen.
// 2 x Salmon nigiri 5,00 + 1 x Salmon maki 6,00 = 16,00
const order = db
  .prepare(
    `INSERT INTO orders (customer_name, phone, address, comment, status, total)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
  .run(
    "Matti Meikäläinen",
    "+358 40 123 4567",
    "Mannerheimintie 1, 00100 Helsinki",
    "Ovipuhelin rikki",
    "new",
    16.0,
  );
const orderId = Number(order.lastInsertRowid);

const insertLine = db.prepare(
  `INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price, quantity)
   VALUES (?, ?, ?, ?, ?)`,
);
insertLine.run(orderId, itemId("Salmon nigiri"), "Salmon nigiri", 5.0, 2);
insertLine.run(orderId, itemId("Salmon maki"), "Salmon maki", 6.0, 1);

const count = (sql) => db.prepare(sql).get().c;
console.log("Seed valmis:");
console.log(`  annoksia ${count("SELECT count(*) AS c FROM menu_items")}`);
console.log(
  `  sushi ${count("SELECT count(*) AS c FROM menu_items WHERE category <> 'drinks'")}, juomia ${count("SELECT count(*) AS c FROM menu_items WHERE category = 'drinks'")}`,
);
console.log(
  `  käyttäjiä ${count("SELECT count(*) AS c FROM users")}, tilauksia ${count("SELECT count(*) AS c FROM orders")}`,
);
console.log(
  `  Admin: ${adminEmail} (salasana: ${process.env.SEED_ADMIN_PASSWORD ? "SEED_ADMIN_PASSWORD" : "VaihdaTama123"})`,
);
