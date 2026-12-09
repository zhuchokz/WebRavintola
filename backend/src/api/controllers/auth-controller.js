import jwt from 'jsonwebtoken';
import 'dotenv/config';
import bcrypt from 'bcrypt';
import process from 'node:process';
import {createUser, findUserByEmail} from '../models/user-model.js';

/**
 * Register a new customer account.
 * @param {import('express').Request} req Body: `name`, `email`, `password`, optional `phone`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const register = async (req, res, next) => {
  try {
    const {name, email, password, phone} = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name?.trim() || !normalizedEmail || !password) {
      return res
        .status(400)
        .json({error: 'Name, email, and password are required'});
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({error: 'Password must be at least 8 characters'});
    }

    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({error: 'Email is already registered'});
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone?.trim() || null,
      role: 'customer',
    });

    return res.status(201).json({
      user: {
        id: userId,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        role: 'customer',
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Authenticate with email/password and issue a JWT (1 hour).
 * @param {import('express').Request} req Body: `email`, `password`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const login = async (req, res, next) => {
  try {
    const {email, password} = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({error: 'Email and password are required'});
    }

    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({error: 'Invalid email or password'});
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({error: 'Invalid email or password'});
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    const token = jwt.sign(
      {id: user.id, role: user.role},
      process.env.JWT_SECRET,
      {
        expiresIn: '1h',
      }
    );

    // Issue session or cookie/token here, then return safe user fields (no password_hash)
    return res.status(200).json({user: safeUser, token});
  } catch (err) {
    next(err);
  }
};

export {register, login};
