import { db } from "../../../../database/index.js";

const getAllMenuItems = (filters = {}) => {
  const conditions = [];
  const params = [];

  if (filters.availableOnly) {
    conditions.push("is_available = 1");
  }
  if (filters.category) {
    conditions.push("category = ?");
    params.push(filters.category);
  }
  if (filters.lactose_free === "true") {
    conditions.push("lactose_free = 1");
  }
  if (filters.gluten_free === "true") {
    conditions.push("gluten_free = 1");
  }
  if (filters.vegan === "true") {
    conditions.push("vegan = 1");
  }
  if (filters.spicy === "true") {
    conditions.push("spicy = 1");
  }

  let sql = "SELECT * FROM menu_items";
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(" AND ")}`;
  }

  // Sorting matching LanguageContext.js
  switch (filters.sort) {
    case "price_asc":
      sql += " ORDER BY price ASC, id ASC";
      break;
    case "price_desc":
      sql += " ORDER BY price DESC, id ASC";
      break;
    case "name":
      sql += " ORDER BY name ASC";
      break;
    default:
      sql += " ORDER BY category ASC, id ASC";
  }

  return db.prepare(sql).all(...params);
};

const getMenuItemById = (id) => {
  return db.prepare("SELECT * FROM menu_items WHERE id = ?").get(id);
};

const getMenuCategories = () => {
  return db
    .prepare("SELECT DISTINCT category FROM menu_items ORDER BY category")
    .all()
    .map((row) => row.category);
};

const addMenuItem = (item) => {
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

  const result = db
    .prepare(
      `INSERT INTO menu_items 
       (name, name_fi, description, description_fi, category, price, image_url, 
        lactose_free, gluten_free, vegan, spicy, contains_allergens, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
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
    );

  return getMenuItemById(Number(result.lastInsertRowid));
};

const updateMenuItem = (id, updates) => {
  const existing = getMenuItemById(id);
  if (!existing) return null;

  const merged = { ...existing, ...updates };
  db.prepare(
    `UPDATE menu_items SET
       name = ?, name_fi = ?, description = ?, description_fi = ?,
       category = ?, price = ?, image_url = ?,
       lactose_free = ?, gluten_free = ?, vegan = ?, spicy = ?,
       contains_allergens = ?, is_available = ?
     WHERE id = ?`,
  ).run(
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
  );

  return getMenuItemById(id);
};

const deleteMenuItem = (id) => {
  const result = db.prepare("DELETE FROM menu_items WHERE id = ?").run(id);
  return result.changes > 0;
};

export {
  getAllMenuItems,
  getMenuItemById,
  getMenuCategories,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
