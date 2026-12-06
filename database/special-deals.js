/**
 * Viikonpäiväkohtaiset tarjoukset ("special deals").
 *
 * Idea: special-deals.json kertoo, mikä annos on minäkin viikonpäivänä
 * alennuksessa. Hinnat eivät ole JSONissa — ne luetaan aina menu_items-
 * taulusta, jotta hinnan muutos ei vaadi kahden paikan päivittämistä.
 * Alennettua hintaa ei tallenneta mihinkään: se lasketaan kysyttäessä.
 *
 * JSON: yksi avain per viikonpäivä, englanniksi, koska Date#getDay()
 * palauttaa indeksin ja avaimet on helppo yhdistää:
 *   0 = sunnuntai, 1 = maanantai, ... 6 = lauantai
 *
 * Ajo tarkistus:  cd database && npm run db:deals
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { query } from "./index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Tarjoustiedoston oletussijainti. */
export const DEALS_FILE = path.join(__dirname, "special-deals.json");

/** Date#getDay()-indeksiä vastaava avain. */
export const DAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

/** Samat avaimet suomeksi, jos UI tarvitsee päivän nimen. */
export const DAY_LABELS_FI = {
  sunday: "sunnuntai",
  monday: "maanantai",
  tuesday: "tiistai",
  wednesday: "keskiviikko",
  thursday: "torstai",
  friday: "perjantai",
  saturday: "lauantai",
};

// Välimuisti: tiedostoa luetaan levyltä vain kun se on muuttunut (mtime).
let cache = { mtimeMs: 0, deals: null };

/**
 * Lukee tarjoukset JSON-tiedostosta. Heittää virheen, jos JSON on rikki.
 * @param {string} [filePath] Testeissä voi antaa toisen tiedoston.
 * @returns {Record<string, {menuItemId: number, discountPercent: number, customNote: string}>}
 */
export function readDeals(filePath = DEALS_FILE) {
  const { mtimeMs } = fs.statSync(filePath);

  if (filePath === DEALS_FILE && cache.deals && cache.mtimeMs === mtimeMs) {
    return cache.deals;
  }

  const deals = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (filePath === DEALS_FILE) {
    cache = { mtimeMs, deals };
  }
  return deals;
}

/**
 * Tarkistaa tarjousdatan muodon ilman tietokantaa.
 * @returns {string[]} Virhelista; tyhjä taulukko = kaikki kunnossa.
 */
export function validateDeals(deals = readDeals()) {
  const errors = [];

  for (const key of DAY_KEYS) {
    const deal = deals[key];
    if (deal === undefined) {
      errors.push(`Puuttuva päivä: ${key}`);
      continue;
    }
    if (!Number.isInteger(deal.menuItemId) || deal.menuItemId < 1) {
      errors.push(`${key}: menuItemId pitää olla positiivinen kokonaisluku`);
    }
    if (
      typeof deal.discountPercent !== "number" ||
      deal.discountPercent < 0 ||
      deal.discountPercent > 90
    ) {
      errors.push(`${key}: discountPercent pitää olla luku välillä 0–90`);
    }
    if (typeof deal.customNote !== "string" || deal.customNote.trim() === "") {
      errors.push(`${key}: customNote puuttuu`);
    }
  }

  for (const key of Object.keys(deals)) {
    if (!DAY_KEYS.includes(key)) {
      errors.push(
        `Tuntematon päiväavain: "${key}" (sallitut: ${DAY_KEYS.join(", ")})`,
      );
    }
  }

  return errors;
}

/** Palauttaa päivän avaimen, esim. "friday". */
export function dayKey(date = new Date()) {
  return DAY_KEYS[date.getDay()];
}

/**
 * Kuluva päivä tarjouksena.
 * @returns {null | {day: string, dayLabelFi: string, menuItemId: number, discountPercent: number, customNote: string}}
 */
export function getTodayDeal(date = new Date(), deals = readDeals()) {
  const key = dayKey(date);
  const deal = deals[key];
  if (!deal) return null;
  return { day: key, dayLabelFi: DAY_LABELS_FI[key], ...deal };
}

/**
 * Alennettu hinta kahden desimaalin tarkkuudella.
 *
 * Lasketaan senteillä kokonaislukuina, koska liukuluvuilla
 * 6.50 * 0.85 = 5.524999... ja toFixed(2) antaisi 5.52, vaikka
 * oikea pyöristys on 5.53. Senteillä laskettu tulos on sama, jonka
 * MariaDB tallentaa DECIMAL(6,2) -sarakkeeseen.
 */
export function applyDiscount(price, discountPercent) {
  const cents = Math.round(Number(price) * 100);
  if (!discountPercent) return cents / 100;
  return Math.round((cents * (100 - discountPercent)) / 100) / 100;
}

/**
 * Kuluva tarjous yhdessä kannan hinnan kanssa.
 * Hinta luetaan menu_items-taulusta; mitään ei kirjoiteta kantaan.
 *
 * @param {Date} [date]
 * @param {(sql: string, params?: unknown[]) => Promise<any[]>} [executor]
 *        Kyselyn suorittaja. Oletuksena database/index.js:n query.
 */
export async function getDealWithPrice(date = new Date(), executor = query) {
  const deal = getTodayDeal(date);
  if (!deal) return null;

  const rows = await executor(
    "SELECT id, name, name_fi, price, is_available FROM menu_items WHERE id = ? LIMIT 1",
    [deal.menuItemId],
  );
  const item = rows[0] ?? null;

  return {
    ...deal,
    item,
    originalPrice: item ? Number(item.price) : null,
    finalPrice: item ? applyDiscount(item.price, deal.discountPercent) : null,
  };
}

/**
 * Hinnoittelee ostoskorin rivit palvelimella. Tätä kutsutaan POST /api/orders
 * -käsittelijästä ennen order_items-rivien inserttiä, jolloin selaimen
 * lähettämä hinta ei voi vaikuttaa loppusummaan.
 *
 * Palauttaa rivit, joissa on sekä alkuperäinen että lopullinen yksikköhinta,
 * joten tilausta tallennettaessa price-sarakkeeseen kirjoitetaan unitPrice.
 *
 * @param {Array<{menuItemId?: number, id?: number, quantity?: number}>} cartItems
 * @param {Date} [date]
 * @param {(sql: string, params?: unknown[]) => Promise<any[]>} [executor]
 */
export async function priceCartLines(
  cartItems,
  date = new Date(),
  executor = query,
) {
  const deal = getTodayDeal(date);
  const lines = [];
  const skipped = [];

  for (const cartItem of cartItems) {
    const menuItemId = Number(cartItem.menuItemId ?? cartItem.id);
    const quantity = Number(cartItem.quantity ?? 1);

    if (
      !Number.isInteger(menuItemId) ||
      menuItemId < 1 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      skipped.push({ cartItem, reason: "virheellinen id tai kappalemäärä" });
      continue;
    }

    const rows = await executor(
      "SELECT id, name, price FROM menu_items WHERE id = ? AND is_available = 1 LIMIT 1",
      [menuItemId],
    );
    const item = rows[0];

    if (!item) {
      skipped.push({
        cartItem,
        reason: "annosta ei löydy tai se ei ole saatavilla",
      });
      continue;
    }

    const onDiscount = Boolean(
      deal && deal.menuItemId === item.id && deal.discountPercent > 0,
    );
    const unitPrice = onDiscount
      ? applyDiscount(item.price, deal.discountPercent)
      : Number(item.price);

    lines.push({
      menuItemId: item.id,
      name: item.name,
      quantity,
      originalPrice: Number(item.price),
      discountPercent: onDiscount ? deal.discountPercent : 0,
      unitPrice,
      lineTotal: Number((unitPrice * quantity).toFixed(2)),
    });
  }

  const total = Number(
    lines.reduce((sum, line) => sum + line.lineTotal, 0).toFixed(2),
  );

  return { day: deal?.day ?? dayKey(date), deal, lines, skipped, total };
}
