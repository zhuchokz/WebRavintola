import {
  getAllMenuItems,
  getMenuItemById,
  getMenuCategories,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../models/menu-model.js';
import {deleteMenuImage} from '../../utils/blob-storage.js';

/**
 * Best-effort delete of a menu image from Vercel Blob (errors are logged only).
 * @param {string|null|undefined} url Blob URL
 * @param {string} context Log message prefix
 * @returns {Promise<void>}
 */
const cleanupMenuImage = async (url, context) => {
  try {
    await deleteMenuImage(url);
  } catch (error) {
    console.error(context, error);
  }
};

/**
 * List menu items with optional category, diet, sort, and availability filters.
 * Pass `?all=true` to include unavailable items (admin panel).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const getMenu = async (req, res, next) => {
  try {
    const items = await getAllMenuItems({
      category: req.query.category,
      lactose_free: req.query.lactose_free,
      gluten_free: req.query.gluten_free,
      vegan: req.query.vegan,
      spicy: req.query.spicy,
      sort: req.query.sort,
      availableOnly: req.query.all !== 'true',
    });
    res.json(items);
  } catch (error) {
    next(error);
  }
};

/**
 * Return distinct menu categories from the database.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await getMenuCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single menu item by id.
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const getSingleMenuItem = async (req, res, next) => {
  try {
    const item = await getMenuItemById(Number(req.params.id));
    if (!item) {
      const error = new Error('Sushi item not found');
      error.status = 404;
      return next(error);
    }
    res.json(item);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a menu item (moderator/admin). Optional image URL from `req.blobImageUrl`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const postMenuItem = async (req, res, next) => {
  let uploadedImageUrl;
  let newItem;
  try {
    uploadedImageUrl = req.blobImageUrl;
    newItem = await addMenuItem({
      ...req.body,
      price: Number(req.body.price),
      image_url: uploadedImageUrl || req.body.image_url || null,
    });
  } catch (error) {
    if (uploadedImageUrl) {
      await cleanupMenuImage(
        uploadedImageUrl,
        'Failed to remove an unreferenced menu image from Vercel Blob.'
      );
    }
    return next(error);
  }
  return res.status(201).json({message: 'Menu item added', item: newItem});
};

/**
 * Update a menu item (moderator/admin). Replaces blob image when provided.
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const putMenuItem = async (req, res, next) => {
  const id = Number(req.params.id);
  let existing;
  let updated;
  try {
    existing = await getMenuItemById(id);
    if (!existing) {
      const error = new Error('Menu item not found');
      error.status = 404;
      throw error;
    }

    const updates = {...req.body};
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (req.blobImageUrl) updates.image_url = req.blobImageUrl;

    updated = await updateMenuItem(id, updates);
    if (!updated) {
      const error = new Error('Menu item not found');
      error.status = 404;
      throw error;
    }

    if (req.blobImageUrl && existing.image_url) {
      await cleanupMenuImage(
        existing.image_url,
        'Failed to remove the replaced menu image from Vercel Blob.'
      );
    }
  } catch (error) {
    if (req.blobImageUrl) {
      await cleanupMenuImage(
        req.blobImageUrl,
        'Failed to remove an unreferenced menu image from Vercel Blob.'
      );
    }
    return next(error);
  }
  return res.json({message: 'Menu item updated', item: updated});
};

/**
 * Delete a menu item and its blob image when present.
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const removeMenuItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await getMenuItemById(id);
    if (!existing) {
      const error = new Error('Menu item not found');
      error.status = 404;
      return next(error);
    }

    const deleted = await deleteMenuItem(id);
    if (!deleted) {
      const error = new Error('Menu item not found');
      error.status = 404;
      return next(error);
    }

    await cleanupMenuImage(
      existing.image_url,
      'Failed to remove the deleted menu image from Vercel Blob.'
    );
    res.json({message: 'Menu item deleted'});
  } catch (error) {
    next(error);
  }
};

export {
  getMenu,
  getCategories,
  getSingleMenuItem,
  postMenuItem,
  putMenuItem,
  removeMenuItem,
};
