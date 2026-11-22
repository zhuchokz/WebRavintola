PRAGMA foreign_keys = ON;

-- Käyttäjät: kirjautuminen ja admin
CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  phone         TEXT,
  role          TEXT    NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Ruokalista: yksi rivi = yksi annos. Ei erillistä dieetti- eikä kategoritataulua.
CREATE TABLE menu_items (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  name               TEXT    NOT NULL,              -- englanti (näytetään kun lang = EN)
  name_fi            TEXT,                          -- suomi (NULL -> käytetään name)
  description        TEXT,
  description_fi     TEXT,
  category           TEXT    NOT NULL,              -- nigiri | maki | rolls | sets | drinks
  price              REAL    NOT NULL CHECK (price >= 0),
  image_url          TEXT,
  lactose_free       INTEGER NOT NULL DEFAULT 0 CHECK (lactose_free IN (0,1)),
  gluten_free        INTEGER NOT NULL DEFAULT 0 CHECK (gluten_free IN (0,1)),
  vegan              INTEGER NOT NULL DEFAULT 0 CHECK (vegan IN (0,1)),
  spicy              INTEGER NOT NULL DEFAULT 0 CHECK (spicy IN (0,1)),
  contains_allergens TEXT,                          -- esim. "fish,soy,sesame" ("" tai NULL = ei tiedossa)
  is_available       INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0,1))
);

-- Tilaukset: kassan tiedot (Cart.jsx:n lomake)
CREATE TABLE orders (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT    NOT NULL,
  phone         TEXT    NOT NULL,
  address       TEXT    NOT NULL,
  comment       TEXT,
  status        TEXT    NOT NULL DEFAULT 'new'
                CHECK (status IN ('new','preparing','ready','picked_up','cancelled')),
  total         REAL    NOT NULL CHECK (total >= 0),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Tilausrivit: nimi ja hinta kopioidaan, jotta ruokalistan muutos ei muuta vanhaa tilausta
CREATE TABLE order_items (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INTEGER          REFERENCES menu_items(id) ON DELETE SET NULL,
  name_snapshot TEXT   NOT NULL,
  price        REAL    NOT NULL CHECK (price >= 0),
  quantity     INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_menu_items_category ON menu_items(category);
CREATE INDEX idx_orders_created      ON orders(created_at DESC);
CREATE INDEX idx_order_items_order   ON order_items(order_id);
