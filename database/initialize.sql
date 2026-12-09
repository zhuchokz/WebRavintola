-- Sushimania full database reset: schema + default seed data.
-- WARNING: This drops and recreates the application tables, deleting all existing rows.
--
-- Run in a SQL client against the database you intend to reset.
-- The default project database name is `sushimania`; change USE below if needed.
--
-- Demo accounts (same defaults as seed.js):
--   admin@sushimania.fi / VaihdaTama123
--   asiakas@example.fi / Asiakas123
-- Change these passwords before using the database outside local development.

CREATE DATABASE IF NOT EXISTS sushimania_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE sushimania_db;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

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

CREATE TABLE menu_items (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name               VARCHAR(120) NOT NULL,
  name_fi            VARCHAR(120) NULL,
  description        VARCHAR(255) NULL,
  description_fi     VARCHAR(255) NULL,
  category           ENUM('nigiri','maki','rolls','sets','drinks') NOT NULL,
  price              DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  image_url          VARCHAR(255) NULL,
  lactose_free       TINYINT(1) NOT NULL DEFAULT 0,
  gluten_free        TINYINT(1) NOT NULL DEFAULT 0,
  vegan              TINYINT(1) NOT NULL DEFAULT 0,
  spicy              TINYINT(1) NOT NULL DEFAULT 0,
  contains_allergens VARCHAR(120) NULL,
  is_available       TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_menu_items_category (category),
  CONSTRAINT chk_menu_items_price CHECK (price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

INSERT INTO menu_items
  (name, name_fi, description, description_fi, category, price,
   lactose_free, gluten_free, vegan, spicy, contains_allergens, is_available)
VALUES
  ('Salmon nigiri', 'Lohi-nigiri', 'Salmon and roe on rice (2 pcs)', 'Lohi ja mäti riisillä (2 kpl)', 'nigiri', 5.00, 1, 1, 0, 0, 'fish', 1),
  ('Grilled salmon nigiri', 'Grillattu lohi-nigiri', 'Grilled salmon, mayonnaise, spring onion (2 pcs)', 'Grillattu lohi, majoneesi, kevätsipuli (2 kpl)', 'nigiri', 5.50, 1, 1, 0, 0, 'fish,egg', 1),
  ('Spicy grilled salmon nigiri', 'Tulinen grillattu lohi-nigiri', 'Grilled salmon, sriracha, sesame seeds (2 pcs)', 'Grillattu lohi, sriracha, seesaminsiemenet (2 kpl)', 'nigiri', 7.00, 1, 1, 0, 1, 'fish,sesame', 1),
  ('Salmon & avocado nigiri', 'Lohi-avokado-nigiri', 'Salmon, avocado, teriyaki, sesame (2 pcs)', 'Lohi, avokado, teriyaki, seesam (2 kpl)', 'nigiri', 6.00, 1, 0, 0, 0, 'fish,gluten,soy,sesame', 1),
  ('Whitefish nigiri', 'Siika-nigiri', 'Whitefish and roe on rice (2 pcs)', 'Siika ja mäti riisillä (2 kpl)', 'nigiri', 6.70, 1, 1, 0, 0, 'fish', 1),
  ('Grilled whitefish nigiri', 'Grillattu siika-nigiri', 'Grilled whitefish on rice (2 pcs)', 'Grillattu siika riisillä (2 kpl)', 'nigiri', 7.00, 1, 1, 0, 0, 'fish', 1),
  ('Shrimp nigiri', 'Katkarapu-nigiri', 'Shrimp, lime mayonnaise, mint (2 pcs)', 'Katkarapu, limemajoneesi, minttu (2 kpl)', 'nigiri', 5.00, 1, 1, 0, 0, 'crustaceans,egg', 1),
  ('Avocado nigiri', 'Avokado-nigiri', 'Avocado, teriyaki, sesame (2 pcs)', 'Avokado, teriyaki, seesam (2 kpl)', 'nigiri', 5.00, 1, 0, 1, 0, 'gluten,soy,sesame', 1),
  ('Tamago nigiri', 'Munakas-nigiri', 'Japanese omelette, mayonnaise, sesame (2 pcs)', 'Japanilainen munakas, majoneesi, seesam (2 kpl)', 'nigiri', 5.00, 1, 1, 0, 0, 'egg,sesame', 1),
  ('Tofu nigiri', 'Tofu-nigiri', 'Inari tofu and sesame (2 pcs)', 'Inari-tofu ja seesam (2 kpl)', 'nigiri', 4.90, 1, 1, 1, 0, 'soy,sesame', 1),
  ('Salmon maki', 'Lohimaki', 'Six rolls with salmon', 'Kuusi rullaa lohella', 'maki', 6.00, 1, 1, 0, 0, 'fish', 1),
  ('Avocado maki', 'Avokado-maki', 'Six rolls with avocado', 'Kuusi rullaa avokadolla', 'maki', 6.00, 1, 1, 1, 0, '', 1),
  ('Tuna maki', 'Tonnikala-maki', 'Six rolls with tuna', 'Kuusi rullaa tonnikalalla', 'maki', 7.00, 1, 1, 0, 0, 'fish', 1),
  ('Cucumber maki', 'Kurkku-maki', 'Six rolls with cucumber', 'Kuusi rullaa kurkulla', 'maki', 6.00, 1, 1, 1, 0, '', 1),
  ('Scampi roll', 'Scampi-roll', 'Scampi tempura, avocado, cream cheese', 'Scampitempura, avokado, tuorejuusto', 'rolls', 12.50, 0, 0, 0, 0, 'gluten,crustaceans,milk,egg', 1),
  ('Salmon roll', 'Lohiroll', 'Cucumber, avocado, onion, grilled salmon', 'Kurkku, avokado, sipuli, grillattu lohi', 'rolls', 13.50, 1, 1, 0, 0, 'fish', 1),
  ('Veggie cheese roll', 'Kasvisjuusto-roll', 'Avocado, cream cheese, cucumber, sesame, mayo', 'Avokado, tuorejuusto, kurkku, seesam, majoneesi', 'rolls', 12.50, 0, 1, 0, 0, 'milk,egg,sesame', 1),
  ('Whitefish roll', 'Siika-roll', 'Scampi tempura, cream cheese, avocado, grilled whitefish', 'Scampitempura, tuorejuusto, avokado, grillattu siika', 'rolls', 14.50, 0, 0, 0, 0, 'gluten,fish,crustaceans,milk,egg', 1),
  ('Eggplant roll', 'Munakoiso-roll', 'Eggplant, vegetable tempura, cream cheese, chili', 'Munakoiso, kasvistempura, tuorejuusto, chili', 'rolls', 14.00, 0, 0, 0, 0, 'gluten,milk,egg', 1),
  ('Maki set 16 pcs', 'Maki-setti 16 kpl', 'Salmon, tuna, cucumber and avocado maki', 'Lohi-, tonnikala-, kurkku- ja avokado-maki', 'sets', 11.90, 1, 1, 0, 0, 'fish', 1),
  ('Small set 10 pcs', 'Pieni setti 10 kpl', 'Four nigiri and six maki', 'Neljä nigiriä ja kuusi maki', 'sets', 16.00, 0, 0, 0, 0, 'fish,egg,sesame', 1),
  ('Salmon set 14 pcs', 'Lohisetti 14 kpl', 'Salmon nigiri and salmon maki', 'Lohi-nigiri ja lohimaki', 'sets', 19.90, 0, 0, 0, 0, 'fish,egg,sesame', 1),
  ('Vegetarian set 14 pcs', 'Vegaani-setti 14 kpl', 'Vegetarian nigiri and uramaki', 'Kasvisnigiri ja kasvisuramaki', 'sets', 20.00, 1, 0, 0, 0, 'gluten,soy,sesame', 1),
  ('Mixed set 12 pcs', 'Sekasetti 12 kpl', 'Four nigiri and one maki', 'Neljä nigiriä ja yksi maki', 'sets', 20.00, 0, 0, 0, 0, 'gluten,fish,crustaceans,milk,egg', 1),
  ('Nigiri set 16 pcs', 'Nigiri-setti 16 kpl', 'Salmon, tuna and shrimp nigiri', 'Lohi-, tonnikala- ja katkarapu-nigiri', 'sets', 20.90, 1, 1, 0, 0, 'fish,crustaceans', 1),
  ('Green tea', 'Vihreä tee', 'Hot green tea', 'Kuuma vihreä tee', 'drinks', 3.00, 1, 1, 1, 0, '', 1),
  ('Green tea lemonade', 'Vihreä tee -limunadi', 'Oishi green tea lemonade', 'Oishi vihreä tee -limunadi', 'drinks', 4.00, 1, 1, 1, 0, '', 1),
  ('Hot matcha', 'Kuuma matcha', 'Hot matcha, whisked in water', 'Kuuma matcha, veteen vatkattuna', 'drinks', 4.00, 1, 1, 1, 0, '', 1),
  ('Matcha latte', 'Matcha latte', 'Matcha with milk, hot or iced', 'Matcha maidolla, kuumana tai jäisenä', 'drinks', 6.50, 0, 1, 0, 0, 'milk', 1),
  ('Coke', 'Coca-Cola', 'Coca-Cola 0,33 l', 'Coca-Cola 0,33 l', 'drinks', 3.00, 1, 1, 1, 0, '', 1),
  ('Kombucha', 'Kombucha', 'Kombucha', 'Kombucha', 'drinks', 5.00, 1, 1, 1, 0, '', 1),
  ('Milk 1 l', 'Maito 1 l', 'Valio kevytmaito 1 l', 'Valio kevytmaito 1 l', 'drinks', 3.50, 0, 1, 0, 0, 'milk', 1);

UPDATE menu_items
SET image_url = CASE id
  WHEN 1 THEN '/img/1_Salmon%20nigiri.png'
  WHEN 2 THEN '/img/2_Grilled%20salmon%20nigiri.jpg'
  WHEN 3 THEN '/img/3_spicygrilled%20salmon%20nigiri.jpg'
  WHEN 4 THEN '/img/4_Salmon%20&%20avocado%20nigiri.jpg'
  WHEN 5 THEN '/img/5_Whitefish%20nigiri.jpg'
  WHEN 6 THEN '/img/6_Grilled%20whitefish%20nigiri.png'
  WHEN 7 THEN '/img/7_Shrimp%20nigiri.png'
  WHEN 8 THEN '/img/8_Avocado%20nigiri.jpg'
  WHEN 9 THEN '/img/9_Tamago%20nigiri.png'
  WHEN 10 THEN '/img/10_Tofu%20nigiri.png'
  WHEN 11 THEN '/img/11_Salmon%20maki.png'
  WHEN 12 THEN '/img/12_Avocado%20maki.jpg'
  WHEN 13 THEN '/img/13_Tuna%20maki.png'
  WHEN 14 THEN '/img/14_Cucumber%20maki.png'
  WHEN 15 THEN '/img/15_Scampi%20roll.png'
  WHEN 16 THEN '/img/16_Salmon%20roll.png'
  WHEN 17 THEN '/img/17_Veggie%20cheese%20roll.png'
  WHEN 18 THEN '/img/18_Whitefish%20roll.png'
  WHEN 19 THEN '/img/19_Eggplant%20roll.png'
  WHEN 20 THEN '/img/20_Maki%20set%2016%20pcs.jpg'
  WHEN 21 THEN '/img/21_Small%20set%2010%20pcs.png'
  WHEN 22 THEN '/img/22_Salmon%20set%2014%20pcs.png'
  WHEN 23 THEN '/img/23_Vegetarian%20set%2014%20pcs.png'
  WHEN 24 THEN '/img/24_Mixed%20set%2012%20pcs.png'
  WHEN 25 THEN '/img/25_Nigiri%20set%2016%20pcs.png'
  WHEN 26 THEN '/img/26_Green%20tea%20.png'
  WHEN 27 THEN '/img/27_Green%20tea%20lemonade.png'
  WHEN 28 THEN '/img/28_Hot%20matcha.png'
  WHEN 29 THEN '/img/29_Matcha%20latte.png'
  WHEN 30 THEN '/img/30_Coke.png'
  WHEN 31 THEN '/img/31_Kombucha.png'
  WHEN 32 THEN '/img/32_Milk%201%20l.png'
END
WHERE id BETWEEN 1 AND 32;

-- These bcrypt hashes correspond to the demo passwords documented above.
INSERT INTO users (name, email, password_hash, role)
VALUES
  ('Ylläpito', 'admin@sushimania.fi', '$2b$10$2BsopBY1M23dNKCo7aDP.Ok1spIfvzEucZNPk8E6eMRyvRmkuQsEi', 'admin'),
  ('Testi Asiakas', 'asiakas@example.fi', '$2b$10$aD8Z/vZM9JRTYGJPd9kEkuL80gzX4Be/ywgxwHe7thvUPQPE1.HPy', 'customer'),
  ('Moderator', 'moderator@sushimania.fi', '$2b$10$2BsopBY1M23dNKCo7aDP.Ok1spIfvzEucZNPk8E6eMRyvRmkuQsEi', 'moderator');

INSERT INTO orders (customer_name, phone, address, city, comment, status, total)
VALUES ('Matti Meikäläinen', '+358 40 123 4567', 'Mannerheimintie 1, 00100', 'Helsinki', 'Ovipuhelin rikki', 'new', 16.00);

SET @seed_order_id = LAST_INSERT_ID();

INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price, quantity)
SELECT @seed_order_id, id, name, 5.00, 2
FROM menu_items
WHERE name = 'Salmon nigiri';

INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price, quantity)
SELECT @seed_order_id, id, name, 6.00, 1
FROM menu_items
WHERE name = 'Salmon maki';
