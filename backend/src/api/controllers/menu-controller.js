import {
  getAllMenuItems,
  getMenuItemById,
  getMenuCategories,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../models/menu-model.js';
import {deleteMenuImage} from '../../utils/blob-storage.js';

// Helper func: deletes the image
const cleanupMenuImage = async (url, context) => {
  try {
    await deleteMenuImage(url);
  } catch (error) {
    console.error(context, error);
  }
};

// GET /api/menu — Public list of available dishes (pass ?all=true in admin panel to see hidden items)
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

// GET /api/menu/categories — Public list of categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await getMenuCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

// GET /api/menu/:id — Single dish details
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

// POST /api/menu — Admin or moderator: Create a new dish (supports optional Multer image upload)
// Refractured to display an image from Blob url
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

// PUT /api/menu/:id — Admin or moderator: Update dish details or image
// Supports blob image now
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

// DELETE /api/menu/:id — Admin: Remove dish from menu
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
