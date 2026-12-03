import {promisePool} from '../../utils/db-connection.js';

/**
 * Fetch menu items from MariaDB with optional category, dietary, and sort filters.
 * Used by Menu.jsx to list dishes and drinks.
 */
const getAllMenuItems = async (filters = {}) => {
  const conditions = [];
  const params = [];

  // By default, only return dishes marked as available in the kitchen
  if (filters.availableOnly) {
    conditions.push('is_available = 1');
  }
  if (filters.category) {
    conditions.push('category = ?');
    params.push(filters.category);
  }
  if (filters.lactose_free === 'true') {
    conditions.push('lactose_free = 1');
  }
  if (filters.gluten_free === 'true') {
    conditions.push('gluten_free = 1');
  }
  if (filters.vegan === 'true') {
    conditions.push('vegan = 1');
  }
  if (filters.spicy === 'true') {
    conditions.push('spicy = 1');
  }

  let sql = 'SELECT * FROM menu_items';
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`;
  }

  // Sort options matching the frontend LanguageContext filter dropdown
  switch (filters.sort) {
    case 'price_asc':
      sql += ' ORDER BY price ASC, id ASC';
      break;
    case 'price_desc':
      sql += ' ORDER BY price DESC, id ASC';
      break;
    case 'name':
      sql += ' ORDER BY name ASC';
      break;
    default:
      sql += ' ORDER BY category ASC, id ASC';
  }

  const [rows] = await promisePool.query(sql, params);
  return rows;
};

/**
 * Fetch a single dish by its primary key ID (used by SushiDetails.jsx).
 */
const getMenuItemById = async (id) => {
  const [rows] = await promisePool.query(
    'SELECT * FROM menu_items WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

/**
 * Return all distinct menu categories currently in the database.
 */
const getMenuCategories = async () => {
  const [rows] = await promisePool.query(
    'SELECT DISTINCT category FROM menu_items ORDER BY category'
  );
  return rows.map((row) => row.category);
};

/**
 * Admin / moderator: Insert a new dish into menu_items and return the newly created row.
 */
const addMenuItem = async (item) => {
  const {
    name,
    name_fi = null,
    description = null,
    description_fi = null,
    category,
    price,
    image_url = null,
    lactose_free = 0,
    gluten_free = 0,
    vegan = 0,
    spicy = 0,
    contains_allergens = null,
    is_available = 1,
  } = item;

  const [result] = await promisePool.query(
    `INSERT INTO menu_items 
     (name, name_fi, description, description_fi, category, price, image_url, 
      lactose_free, gluten_free, vegan, spicy, contains_allergens, is_available)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      name_fi,
      description,
      description_fi,
      category,
      price,
      image_url,
      lactose_free ? 1 : 0,
      gluten_free ? 1 : 0,
      vegan ? 1 : 0,
      spicy ? 1 : 0,
      contains_allergens,
      is_available ? 1 : 0,
    ]
  );

  return getMenuItemById(result.insertId);
};

/**
 * Admin / moderator: Update an existing dish by merging incoming changes with current values.
 */
const updateMenuItem = async (id, updates) => {
  const existing = await getMenuItemById(id);
  if (!existing) return null;

  const merged = {...existing, ...updates};
  await promisePool.query(
    `UPDATE menu_items SET
       name = ?, name_fi = ?, description = ?, description_fi = ?,
       category = ?, price = ?, image_url = ?,
       lactose_free = ?, gluten_free = ?, vegan = ?, spicy = ?,
       contains_allergens = ?, is_available = ?
     WHERE id = ?`,
    [
      merged.name,
      merged.name_fi,
      merged.description,
      merged.description_fi,
      merged.category,
      merged.price,
      merged.image_url,
      merged.lactose_free ? 1 : 0,
      merged.gluten_free ? 1 : 0,
      merged.vegan ? 1 : 0,
      merged.spicy ? 1 : 0,
      merged.contains_allergens,
      merged.is_available ? 1 : 0,
      id,
    ]
  );

  return getMenuItemById(id);
};

/**
 * Admin / moderator: Delete a dish by ID.
 * Note: Existing orders keep their name_snapshot and price even if a dish is deleted.
 */
const deleteMenuItem = async (id) => {
  const [result] = await promisePool.query(
    'DELETE FROM menu_items WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
};

export {
  getAllMenuItems,
  getMenuItemById,
  getMenuCategories,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
