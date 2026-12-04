import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool, closePool } from "./index.js";
import { hashPassword } from "./password.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const connection = await pool.getConnection();
try {
  // Tyhjennys lapsista vanhempiin. TRUNCATE nollaa myös AUTO_INCREMENTin,
  // joten id:t ovat jokaisella koneella samat (1..32).
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const table of ["order_items", "orders", "menu_items", "users"]) {
    await connection.query(`TRUNCATE TABLE ${table}`);
  }
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");

  // Ruokalista tulee yhdestä tiedostosta, jotta seed ja käsin ajo antavat saman datan.
 

const menuSql = fs.readFileSync(path.join(__dirname, "menu-v1.sql"), "utf8");
  await connection.query(menuSql);

  const imgDir = path.join(__dirname, "img");
  for (const file of fs.readdirSync(imgDir)) {
    const match = file.match(/^(\d+)_/);
    if (!match) continue;
    const menuId = Number(match[1]);
    const imageUrl = encodeURI(`/img/${file}`);
    await connection.query(
      "UPDATE menu_items SET image_url = ? WHERE id = ?",
      [imageUrl, menuId],
    );
  }



  const itemId = async (name) => {
    const [rows] = await connection.query(
      "SELECT id FROM menu_items WHERE name = ? LIMIT 1",
      [name],
    );
    if (rows.length === 0)
      throw new Error(`Annos puuttuu ruokalistalta: ${name}`);
    return rows[0].id;
  };

  const adminEmail = "admin@sushimania.fi";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "VaihdaTama123";
  await connection.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    ["Ylläpito", adminEmail, await hashPassword(adminPassword), "admin"],
  );
  await connection.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    [
      "Testi Asiakas",
      "asiakas@example.fi",
      await hashPassword("Asiakas123"),
      "customer",
    ],
  );

  // Yksi esimerkkitilaus, jotta admin-näkymällä on dataa ja snapshot-testi on mahdollinen.
  // 2 x Salmon nigiri 5,00 + 1 x Salmon maki 6,00 = 16,00
  const [orderResult] = await connection.query(
    `INSERT INTO orders (customer_name, phone, address, comment, status, total)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      "Matti Meikäläinen",
      "+358 40 123 4567",
      "Mannerheimintie 1, 00100 Helsinki",
      "Ovipuhelin rikki",
      "new",
      16.0,
    ],
  );
  const orderId = orderResult.insertId;

  const lines = [
    ["Salmon nigiri", 5.0, 2],
    ["Salmon maki", 6.0, 1],
  ];
  for (const [name, price, quantity] of lines) {
    await connection.query(
      `INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price, quantity)
       VALUES (?, ?, ?, ?, ?)`,
      [orderId, await itemId(name), name, price, quantity],
    );
  }

  const count = async (sql) => {
    const [[row]] = await connection.query(sql);
    return Number(row.c);
  };

  console.log("Seed valmis:");
  console.log(
    `  annoksia ${await count("SELECT COUNT(*) AS c FROM menu_items")}`,
  );
  console.log(
    `  sushi ${await count("SELECT COUNT(*) AS c FROM menu_items WHERE category <> 'drinks'")}` +
      `, juomia ${await count("SELECT COUNT(*) AS c FROM menu_items WHERE category = 'drinks'")}`,
  );
  console.log(
    `  käyttäjiä ${await count("SELECT COUNT(*) AS c FROM users")}` +
      `, tilauksia ${await count("SELECT COUNT(*) AS c FROM orders")}`,
  );
  console.log(
    `  Admin: ${adminEmail} (salasana: ${process.env.SEED_ADMIN_PASSWORD ? "SEED_ADMIN_PASSWORD" : "VaihdaTama123"})`,
  );
} catch (error) {
  console.error("Seed epäonnistui:", error.message);
  process.exitCode = 1;
} finally {
  connection.release();
  await closePool();
}
