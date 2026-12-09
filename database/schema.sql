-- Sushimania-tietokanta: MariaDB 10.4+ (myös Azure Database for MariaDB/MySQL).
--
-- Ajo HeidiSQL:ssä:
--   1) valitse vasemmalta tietokanta (esim. sushimania)
--   2) File -> Run SQL file... -> valitse tämä tiedosto -> Execute
--
-- Ajo terminaalista (luo myös tietokannan, jos puuttuu):
--   cd backend && npm run db:init
--
-- Tiedosto on idempotentti: se pudottaa ja luo taulut uudelleen.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- Käyttäjät: kirjautuminen ja admin. Salasana on bcrypt-hash (password.js).
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(30)  NULL,
  role          ENUM('customer','moderator', 'admin') NOT NULL DEFAULT 'customer',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ruokalista: yksi rivi = yksi annos. Ei erillistä dieetti- eikä kategoritataulua.
CREATE TABLE menu_items (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name               VARCHAR(120) NOT NULL,          -- englanti
  name_fi            VARCHAR(120) NULL,              -- suomi (NULL -> käytetään name)
  description        VARCHAR(255) NULL,
  description_fi     VARCHAR(255) NULL,
  category           ENUM('nigiri','maki','rolls','sets','drinks') NOT NULL,
  price              DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  image_url          VARCHAR(255) NULL,
  lactose_free       TINYINT(1) NOT NULL DEFAULT 0,   -- 1 = laktoositon
  gluten_free        TINYINT(1) NOT NULL DEFAULT 0,   -- 1 = gluteeniton
  vegan              TINYINT(1) NOT NULL DEFAULT 0,   -- 1 = vegaani
  spicy              TINYINT(1) NOT NULL DEFAULT 0,   -- 1 = tulinen
  contains_allergens VARCHAR(120) NULL,               -- esim. "fish,soy,sesame"; NULL = ei tiedossa
  is_available       TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_menu_items_category (category),
  CONSTRAINT chk_menu_items_price CHECK (price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tilaukset: kassan tiedot (Cart.jsx:n lomake)
CREATE TABLE orders (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id       INT UNSIGNED NULL,
  customer_name VARCHAR(100) NOT NULL,
  phone         VARCHAR(30)  NOT NULL,
  address       VARCHAR(255) NOT NULL,
  city          VARCHAR(80)  NULL,
  comment       VARCHAR(255) NULL,
  status        ENUM('new','preparing','ready','picked_up','cancelled') NOT NULL DEFAULT 'new',
  total         DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_orders_created (created_at),
  KEY idx_orders_user (user_id),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT chk_orders_total CHECK (total >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tilausrivit: nimi ja hinta kopioidaan, jotta ruokalistan muutos ei muuta vanhaa tilausta
CREATE TABLE order_items (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id      INT UNSIGNED NOT NULL,
  menu_item_id  INT UNSIGNED NULL,
  name_snapshot VARCHAR(120) NOT NULL,
  price         DECIMAL(6,2) NOT NULL,
  quantity      INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  KEY idx_order_items_menu (menu_item_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_menu FOREIGN KEY (menu_item_id) REFERENCES menu_items (id) ON DELETE SET NULL,
  CONSTRAINT chk_order_items_price CHECK (price >= 0),
  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;