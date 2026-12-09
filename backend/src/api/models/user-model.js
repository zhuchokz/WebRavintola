import promisePool from '../../utils/db-connection.js';

/**
 * Find a user by email (includes `password_hash` for login).
 * @param {string} email Normalized email
 * @returns {Promise<object|null>}
 */
const findUserByEmail = async (email) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, password_hash, phone, role, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
};

/**
 * Find a user by id (no password hash).
 * @param {number} id
 * @returns {Promise<object|null>}
 */
const findUserById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
};

/**
 * List all users ordered by id (no password hashes).
 * @returns {Promise<object[]>}
 */
const listUsers = async () => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role, created_at FROM users ORDER BY id'
  );
  return rows;
};

/**
 * Insert a user and return the new primary key.
 * @param {object} user
 * @param {string} user.name
 * @param {string} user.email
 * @param {string} user.passwordHash bcrypt hash
 * @param {string|null} [user.phone]
 * @param {string} user.role `customer` | `moderator` | `admin`
 * @returns {Promise<number>} Insert id
 */
const createUser = async ({name, email, passwordHash, phone, role}) => {
  const [result] = await promisePool.execute(
    `INSERT INTO users (name, email, password_hash, phone, role, created_at)
     VALUES (?, ?, ?, ?, ?, NOW())`,
    [name, email, passwordHash, phone || null, role]
  );
  return result.insertId;
};

/**
 * Update an existing user. Pass `passwordHash` to change the password.
 * @param {number} id
 * @param {object} updates
 * @param {string} [updates.name]
 * @param {string} [updates.email]
 * @param {string|null} [updates.phone]
 * @param {string} [updates.role]
 * @param {string} [updates.passwordHash]
 * @returns {Promise<object|null>} Updated safe user row, or null if missing
 */
const updateUser = async (id, updates) => {
  const existing = await findUserById(id);
  if (!existing) return null;

  const updated = {...existing, ...updates};
  const fields = ['name = ?', 'email = ?', 'phone = ?', 'role = ?'];
  const values = [updated.name, updated.email, updated.phone, updated.role];

  if (updates.passwordHash !== undefined) {
    fields.push('password_hash = ?');
    values.push(updates.passwordHash);
  }

  values.push(id);
  await promisePool.execute(
    `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  return findUserById(id);
};

/**
 * Delete a user by id.
 * @param {number} id
 * @returns {Promise<boolean>} True when a row was deleted
 */
const deleteUser = async (id) => {
  const [result] = await promisePool.execute('DELETE FROM users WHERE id = ?', [
    id,
  ]);
  return result.affectedRows > 0;
};

export {
  findUserByEmail,
  findUserById,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
};
