/**
 * Tarjousten tarkistus:  cd database && npm run db:deals
 *
 * 1) JSON on ehjä ja siinä on kaikki seitsemän päivää.
 * 2) Jokainen menuItemId löytyy menu_items-taulusta.
 * 3) Näyttää kuluvan päivän alkuperäisen ja alennetun hinnan.
 * 4) Hinnoittelee esimerkkiostoskorin samalla logiikalla kuin tilaus tekee.
 *
 * Mitään ei kirjoiteta kantaan.
 */

import { closePool, query } from "./index.js";
import {
  DAY_KEYS,
  DAY_LABELS_FI,
  applyDiscount,
  dayKey,
  getTodayDeal,
  priceCartLines,
  readDeals,
  validateDeals,
} from "./special-deals.js";

const ok = (text) => console.log(`  ✓ ${text}`);
const warn = (text) => console.log(`  ! ${text}`);

try {
  const deals = readDeals();
  const errors = validateDeals(deals);

  console.log(
    `Tarjoukset: ${Object.keys(deals).length} päivää (${DAY_KEYS.length} odotettu)`,
  );
  if (errors.length > 0) {
    console.log("Muotovirheet:");
    for (const error of errors) warn(error);
  } else {
    ok("JSON on muodollisesti kunnossa");
  }

  const rows = await query("SELECT id, name, price FROM menu_items");
  const prices = new Map(rows.map((row) => [row.id, row]));

  let missing = 0;
  for (const key of DAY_KEYS) {
    const deal = deals[key];
    if (!deal) continue;
    const item = prices.get(deal.menuItemId);
    if (!item) {
      missing += 1;
      warn(
        `${DAY_LABELS_FI[key]}: menuItemId ${deal.menuItemId} ei löydy ruokalistalta`,
      );
      continue;
    }
    const finalPrice = applyDiscount(item.price, deal.discountPercent);
    ok(
      `${DAY_LABELS_FI[key].padEnd(10)} #${String(item.id).padEnd(2)} ${item.name.padEnd(26)} ` +
        `${Number(item.price).toFixed(2)} € -> ${finalPrice.toFixed(2)} € (-${deal.discountPercent} %)`,
    );
  }

  const today = getTodayDeal();
  console.log(
    `\nTänään (${today ? today.dayLabelFi : dayKey()}): ${today ? `${today.customNote} — annos #${today.menuItemId}, -${today.discountPercent} %` : "ei tarjousta"}`,
  );

  // Esimerkkiostoskori: tarjousannos + kaksi muuta, jotta näkee ettei
  // alennus leviä vääriin riveihin.
  const sample = [
    { menuItemId: today?.menuItemId ?? 1, quantity: 2 },
    { menuItemId: 10, quantity: 1 },
    { menuItemId: 26, quantity: 3 },
  ];
  const priced = await priceCartLines(sample);
  console.log(
    "\nEsimerkkiostoskori (hinnat kannasta, alennus vain tarjousriville):",
  );
  for (const line of priced.lines) {
    const discount =
      line.discountPercent > 0 ? ` (-${line.discountPercent} %)` : "";
    ok(
      `${line.quantity} x ${line.name.padEnd(26)} ${line.unitPrice.toFixed(2)} €${discount} = ${line.lineTotal.toFixed(2)} €`,
    );
  }
  console.log(`  Yhteensä ${priced.total.toFixed(2)} €`);

  if (priced.skipped.length > 0) {
    console.log("\nOhitetut rivit:");
    for (const entry of priced.skipped)
      warn(`${JSON.stringify(entry.cartItem)} — ${entry.reason}`);
  }

  const failed = errors.length > 0 || missing > 0;
  console.log(
    `\n${failed ? "TARKISTUS: korjattavaa löytyi" : "TARKISTUS: kaikki kunnossa"}`,
  );
  await closePool();
  process.exit(failed ? 1 : 0);
} catch (error) {
  console.error(`Tarkistus epäonnistui: ${error.message}`);
  console.error(
    "Onko MariaDB käynnissä ja .env kunnossa? (ks. backend/.env.example)",
  );
  await closePool();
  process.exit(1);
}
