import {
  getAllMenuItems,
  getMenuItemById,
  getMenuCategories,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../models/menu-model.js';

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

// POST /api/menu — Admin: Create a new dish (supports optional Multer image upload)
const postMenuItem = async (req, res, next) => {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null;
    const newItem = await addMenuItem({
      ...req.body,
      price: Number(req.body.price),
      image_url: imageUrl,
    });
    res.status(201).json({ message: 'Menu item added', item: newItem });
  } catch (error) {
    next(error);
  }
};

// PUT /api/menu/:id — Admin: Update dish details or image
const putMenuItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const updates = { ...req.body };
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (req.file) updates.image_url = `/uploads/${req.file.filename}`;

    const updated = await updateMenuItem(id, updates);
    if (!updated) {
      const error = new Error('Menu item not found');
      error.status = 404;
      return next(error);
    }
    res.json({ message: 'Menu item updated', item: updated });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/menu/:id — Admin: Remove dish from menu
const removeMenuItem = async (req, res, next) => {
  try {
    const deleted = await deleteMenuItem(Number(req.params.id));
    if (!deleted) {
      const error = new Error('Menu item not found');
      error.status = 404;
      return next(error);
    }
    res.json({ message: 'Menu item deleted' });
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