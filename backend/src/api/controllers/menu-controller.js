import {
  getAllMenuItems,
  getMenuItemById,
  getMenuCategories,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../models/menu-model.js';

const getMenu = (req, res, next) => {
  try {
    const items = getAllMenuItems({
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

const getCategories = (req, res, next) => {
  try {
    const categories = getMenuCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

const getSingleMenuItem = (req, res, next) => {
  try {
    const item = getMenuItemById(Number(req.params.id));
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

const postMenuItem = (req, res, next) => {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null;
    const newItem = addMenuItem({
      ...req.body,
      price: Number(req.body.price),
      image_url: imageUrl,
    });
    res.status(201).json({ message: 'Menu item added', item: newItem });
  } catch (error) {
    next(error);
  }
};

const putMenuItem = (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const updates = { ...req.body };
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (req.file) updates.image_url = `/uploads/${req.file.filename}`;

    const updated = updateMenuItem(id, updates);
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

const removeMenuItem = (req, res, next) => {
  try {
    const deleted = deleteMenuItem(Number(req.params.id));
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