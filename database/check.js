import { DB_CONFIG, pool, closePool } from "./index.js";

const count = async (table) => {
  const [[row]] = await pool.query(`SELECT COUNT(*) AS c FROM ${table}`);
  return Number(row.c);
};

console.log("Rivimäärät:");
for (const table of ["menu_items", "users", "orders", "order_items"]) {
  console.log(`  ${table}: ${await count(table)}`);
}

console.log("\nKategoriat:");
const [categories] = await pool.query(
  "SELECT category, COUNT(*) AS n FROM menu_items GROUP BY category ORDER BY category",
);
for (const row of categories) {
  console.log(`  ${row.category}: ${Number(row.n)}`);
}

const [[flags]] = await pool.query(
  `SELECT
     SUM(lactose_free) AS lf,
     SUM(gluten_free)  AS gf,
     SUM(vegan)        AS vegan,
     SUM(spicy)        AS spicy,
     SUM(CASE WHEN contains_allergens IS NOT NULL THEN 1 ELSE 0 END) AS with_allergens
   FROM menu_items`,
);
console.log(
  `\nLiput: laktoositon ${Number(flags.lf)}, gluteeniton ${Number(flags.gf)}, vegaani ${Number(flags.vegan)},` +
    ` tulinen ${Number(flags.spicy)}, allergeenit merkitty ${Number(flags.with_allergens)}`,
);

console.log("\nSaatavilla olevat annokset (kuten API palauttaisi):");
const [rows] = await pool.query(
  `SELECT id, name, name_fi, price, category, is_available, vegan, spicy, contains_allergens
   FROM menu_items WHERE is_available = 1 ORDER BY category, id LIMIT 6`,
);
for (const r of rows) {
  console.log(
    `  #${r.id} ${r.name} / ${r.name_fi ?? "-"} — ${Number(r.price).toFixed(2)} € (${r.category})` +
      `${r.vegan ? " vegan" : ""}${r.spicy ? " spicy" : ""}` +
      `${r.contains_allergens ? ` [${r.contains_allergens}]` : ""}`,
  );
}

const [orders] = await pool.query(
  `SELECT o.id, o.customer_name, o.total,
          GROUP_CONCAT(CONCAT(oi.quantity, 'x ', oi.name_snapshot) ORDER BY oi.id SEPARATOR ', ') AS order_lines,
          SUM(oi.price * oi.quantity) AS computed
   FROM orders o
   JOIN order_items oi ON oi.order_id = o.id
   GROUP BY o.id, o.customer_name, o.total`,
);
if (orders.length === 0) {
  console.log("\nEi tilauksia. Aja ensin: npm run db:reset");
} else {
  for (const order of orders) {
    const total = Number(order.total);
    const computed = Number(order.computed);
    console.log(
      `\nEsimerkkitilaus #${order.id} (${order.customer_name}): ${order.order_lines}`,
    );
    console.log(
      `  tallennettu total ${total.toFixed(2)} €, riveistä laskettu ${computed.toFixed(2)} €` +
        ` → ${total.toFixed(2) === computed.toFixed(2) ? "täsmää" : "EI TÄSMÄÄ"}`,
    );
  }
}

// InnoDB valvoo vierasavaimia aina, mutta tarkistetaan että ne on määritelty skeemaan.
const [[fk]] = await pool.query(
  `SELECT COUNT(*) AS c FROM information_schema.referential_constraints WHERE constraint_schema = ?`,
  [DB_CONFIG.database],
);
console.log(`Vierasavaimia määritelty: ${Number(fk.c)}`);

await closePool();
