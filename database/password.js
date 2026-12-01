import bcrypt from "bcrypt";

// bcrypt:n työkerroin. 10 on hyvä tasapaino turvallisuuden ja nopeuden välillä.
const ROUNDS = Number(process.env.BCRYPT_ROUNDS ?? 10);

/**
 * Hashaa salasanan bcrypt-algoritmilla.
 * Hash on muotoa "$2b$10$...." ja sisältää suolan, joten erillistä salt-saraketta ei tarvita.
 * @param {string} password Selkokielinen salasana.
 * @returns {Promise<string>} bcrypt-hash.
 */
export async function hashPassword(password) {
  return bcrypt.hash(String(password), ROUNDS);
}

/**
 * Vertaa syötettyä salasanaa tallennettuun bcrypt-hashiin.
 * Vanhat scrypt-hashit ("scrypt$...") eivät enää kelpaa: ne on luotava uudelleen
 * (npm run db:reset tai salasanan vaihto).
 * @param {string} password Syötetty salasana.
 * @param {string} stored Tietokantaan tallennettu hash.
 * @returns {Promise<boolean>} Täsmääkö salasana.
 */
export async function verifyPassword(password, stored) {
  const hash = String(stored ?? "");
  if (!hash.startsWith("$2")) return false;
  try {
    return await bcrypt.compare(String(password), hash);
  } catch {
    return false;
  }
}
