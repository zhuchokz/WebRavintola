import bcrypt from 'bcrypt';
import {
  createUser,
  deleteUser as removeUser,
  findUserByEmail,
  findUserById,
  listUsers,
  updateUser,
} from '../models/user-model.js';

/** @type {Set<string>} */
const allowedRoles = new Set(['customer', 'moderator', 'admin']);

/**
 * Parse a positive integer user id from a route param.
 * @param {unknown} value
 * @returns {number|null}
 */
const parseUserId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/**
 * List all users (admin).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @throws {Error} Database errors are rethrown for the error middleware
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await listUsers();
    res.json(users);
  } catch (error) {
    throw error;
  }
};

/**
 * Get a user by id (self or admin).
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @throws {Error} 400 invalid id, 404 not found
 */
const getUserById = async (req, res) => {
  try {
    const id = parseUserId(req.params.id);
    if (id === null) {
      const error = new Error('User ID must be a positive integer');
      error.status = 400;
      throw error;
    }

    const user = await findUserById(id);
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }
    res.json(user);
  } catch (error) {
    throw error;
  }
};

/**
 * Create a user with an optional role (admin). Defaults to `customer`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @throws {Error} 400 validation, 409 email taken
 */
const postUser = async (req, res) => {
  try {
    const {name, email, password, phone, role = 'customer'} = req.body || {};
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      (phone !== undefined && phone !== null && typeof phone !== 'string')
    ) {
      const error = new Error('Invalid user data');
      error.status = 400;
      throw error;
    }

    const normalizedEmail = email?.trim().toLowerCase();

    if (!name?.trim() || !normalizedEmail || !password) {
      const error = new Error('Name, email, and password are required');
      error.status = 400;
      throw error;
    }

    if (password.length < 8) {
      const error = new Error('Password must be at least 8 characters');
      error.status = 400;
      throw error;
    }

    if (!allowedRoles.has(role)) {
      const error = new Error('Role must be customer, moderator or admin');
      error.status = 400;
      throw error;
    }

    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      const error = new Error('Email is already registered');
      error.status = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = await createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone?.trim() || null,
      role,
    });

    res.status(201).json({user: await findUserById(id)});
  } catch (error) {
    throw error;
  }
};

/**
 * Update user fields. Role changes are expected to be gated by middleware.
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @throws {Error} 400/404/409 depending on input
 */
const putUser = async (req, res) => {
  try {
    const id = parseUserId(req.params.id);
    if (id === null) {
      const error = new Error('User ID must be a positive integer');
      error.status = 400;
      throw error;
    }

    const currentUser = await findUserById(id);
    if (!currentUser) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }

    const body = req.body || {};
    const updates = {};

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        const error = new Error('Name cannot be empty');
        error.status = 400;
        throw error;
      }
      updates.name = body.name.trim();
    }

    if (body.email !== undefined) {
      if (typeof body.email !== 'string' || !body.email.trim()) {
        const error = new Error('Email cannot be empty');
        error.status = 400;
        throw error;
      }
      updates.email = body.email.trim().toLowerCase();
      const existing = await findUserByEmail(updates.email);
      if (existing && existing.id !== id) {
        const error = new Error('Email is already registered');
        error.status = 409;
        throw error;
      }
    }

    if (body.phone !== undefined) {
      if (body.phone !== null && typeof body.phone !== 'string') {
        const error = new Error('Phone must be a string or null');
        error.status = 400;
        throw error;
      }
      updates.phone = body.phone?.trim() || null;
    }

    if (body.role !== undefined) {
      if (!allowedRoles.has(body.role)) {
        const error = new Error('Role must be customer, moderator, or admin');
        error.status = 400;
        throw error;
      }
      updates.role = body.role;
    }

    if (body.password !== undefined) {
      if (typeof body.password !== 'string' || body.password.length < 8) {
        const error = new Error('Password must be at least 8 characters');
        error.status = 400;
        throw error;
      }
      updates.passwordHash = await bcrypt.hash(body.password, 10);
    }

    if (Object.keys(updates).length === 0) {
      const error = new Error('At least one user field must be provided');
      error.status = 400;
      throw error;
    }

    const user = await updateUser(id, updates);
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }
    res.json({user});
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a user by id (admin).
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @returns {Promise<void>}
 * @throws {Error} 400 invalid id, 404 not found
 */
const deleteUser = async (req, res) => {
  try {
    const id = parseUserId(req.params.id);
    if (id === null) {
      const error = new Error('User ID must be a positive integer');
      error.status = 400;
      throw error;
    }

    const deleted = await removeUser(id);
    if (!deleted) {
      const error = new Error('User not found');
      error.status = 404;
      throw error;
    }
    res.json({message: 'User deleted'});
  } catch (error) {
    throw error;
  }
};

export {getAllUsers, getUserById, postUser, putUser, deleteUser};
