import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hashaa salasanan scrypt-algoritmilla.
 * @param {string} password Selkokielinen salasana.
 * @returns {string} Muodossa "scrypt$<salt>$<hash>".
 */
export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

/**
 * Vertaa syötettyä salasanaa tallennettuun hashiin.
 * @param {string} password Syötetty salasana.
 * @param {string} stored Tietokantaan tallennettu hash.
 * @returns {boolean} Täsmääkö salasana.
 */
export function verifyPassword(password, stored) {
  const [scheme, salt, hash] = String(stored).split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}
