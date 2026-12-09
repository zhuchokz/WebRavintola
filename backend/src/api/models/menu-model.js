import promisePool from '../../utils/db-connection.js';

/**
 * @typedef {object} MenuFilters
 * @property {boolean} [availableOnly] When true, only rows with `is_available = 1`
 * @property {string} [category] Menu category filter
 * @property {string} [lactose_free] `"true"` to require lactose-free
 * @property {string} [gluten_free] `"true"` to require gluten-free
 * @property {string} [vegan] `"true"` to require vegan
 * @property {string} [spicy] `"true"` to require spicy
 * @property {"price_asc"|"price_desc"|"name"|string} [sort] Sort key
 */

/**
 * @typedef {object} MenuItemInput
 * @property {string} name
 * @property {string|null} [name_fi]
 * @property {string|null} [description]
 * @property {string|null} [description_fi]
 * @property {string} category
 * @property {number} price
 * @property {string|null} [image_url]
 * @property {number|boolean} [lactose_free]
 * @property {number|boolean} [gluten_free]
 * @property {number|boolean} [vegan]
 * @property {number|boolean} [spicy]
 * @property {string|null} [contains_allergens]
 * @property {number|boolean} [is_available]
 */

/**
 * Fetch menu items from MariaDB with optional category, dietary, and sort filters.
 * @param {MenuFilters} [filters={}]
 * @returns {Promise<object[]>} Menu item rows
 */
const getAllMenuItems = async (filters = {}) => {
  const conditions = [];
  const params = [];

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
 * Fetch a single dish by primary key.
 * @param {number} id Menu item id
 * @returns {Promise<object|null>}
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
 * @returns {Promise<string[]>}
 */
const getMenuCategories = async () => {
  const [rows] = await promisePool.query(
    'SELECT DISTINCT category FROM menu_items ORDER BY category'
  );
  return rows.map((row) => row.category);
};

/**
 * Insert a new dish into `menu_items` and return the created row.
 * @param {MenuItemInput} item
 * @returns {Promise<object|null>}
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
 * Update an existing dish by merging incoming changes with current values.
 * @param {number} id Menu item id
 * @param {Partial<MenuItemInput>} updates Fields to overwrite
 * @returns {Promise<object|null>} Updated row, or null if missing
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
 * Delete a dish by id. Existing orders keep `name_snapshot` and price.
 * @param {number} id Menu item id
 * @returns {Promise<boolean>} True when a row was deleted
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
