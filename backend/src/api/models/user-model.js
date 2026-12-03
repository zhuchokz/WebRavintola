import promisePool from '../../utils/db-connection.js';

// Find a user by their email
const findUserByEmail = async (email) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, password_hash, phone, role, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
};

// Find a user by their ID
const findUserById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
};

// List all users ordered by ID
const listUsers = async () => {
  const [rows] = await promisePool.execute(
    'SELECT id, name, email, phone, role, created_at FROM users ORDER BY id'
  );
  return rows;
};

// Create a new user with any role (admin only)
const createUser = async ({name, email, passwordHash, phone, role}) => {
  const [result] = await promisePool.execute(
    `INSERT INTO users (name, email, password_hash, phone, role, created_at)
     VALUES (?, ?, ?, ?, ?, NOW())`,
    [name, email, passwordHash, phone || null, role]
  );
  return result.insertId;
};

// Update an existing user with new information (roles are updated only by admin)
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

// Delete a user (admin only)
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
  createCustomer,
};
