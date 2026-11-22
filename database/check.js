import { db } from "./index.js";

const count = (table) =>
  db.prepare(`SELECT count(*) AS c FROM ${table}`).get().c;

console.log("Rivimäärät:");
for (const table of ["menu_items", "users", "orders", "order_items"]) {
  console.log(`  ${table}: ${count(table)}`);
}

console.log("\nKategoriat:");
for (const row of db
  .prepare(
    "SELECT category, count(*) AS n FROM menu_items GROUP BY category ORDER BY category",
  )
  .all()) {
  console.log(`  ${row.category}: ${row.n}`);
}

const flags = db
  .prepare(
    `SELECT
       sum(lactose_free) AS lf,
       sum(gluten_free)  AS gf,
       sum(vegan)        AS vegan,
       sum(spicy)        AS spicy,
       sum(CASE WHEN contains_allergens IS NOT NULL THEN 1 ELSE 0 END) AS with_allergens
     FROM menu_items`,
  )
  .get();
console.log(
  `\nLiput: laktoositon ${flags.lf}, gluteeniton ${flags.gf}, vegaani ${flags.vegan}, tulinen ${flags.spicy}, allergeenit merkitty ${flags.with_allergens}`,
);

console.log("\nSaatavilla olevat annokset (kuten API palauttaisi):");
const rows = db
  .prepare(
    `SELECT id, name, name_fi, price, category, is_available, vegan, spicy, contains_allergens
     FROM menu_items WHERE is_available = 1 ORDER BY category, id LIMIT 6`,
  )
  .all();
for (const r of rows) {
  console.log(
    `  #${r.id} ${r.name} / ${r.name_fi ?? "-"} — ${r.price.toFixed(2)} € (${r.category})` +
      `${r.vegan ? " vegan" : ""}${r.spicy ? " spicy" : ""}` +
      `${r.contains_allergens ? ` [${r.contains_allergens}]` : ""}`,
  );
}

const order = db
  .prepare(
    `SELECT o.id, o.customer_name, o.total,
            group_concat(oi.quantity || 'x ' || oi.name_snapshot, ', ') AS lines,
            sum(oi.price * oi.quantity) AS computed
     FROM orders o JOIN order_items oi ON oi.order_id = o.id
     GROUP BY o.id`,
  )
  .get();
console.log(
  `\nEsimerkkitilaus #${order.id} (${order.customer_name}): ${order.lines}`,
);
console.log(
  `  tallennettu total ${order.total.toFixed(2)} €, riveistä laskettu ${order.computed.toFixed(2)} €` +
    ` → ${order.total.toFixed(2) === order.computed.toFixed(2) ? "täsmää" : "EI TÄSMÄÄ"}`,
);

const fk = db.prepare("PRAGMA foreign_keys").get();
console.log(`Vierasavaimet päällä: ${fk.foreign_keys === 1}`);
