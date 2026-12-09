-- Kyselyt, joita API käyttää. EI ajeta automaattisesti — nämä ovat dokumentaatio
-- ja lähde server.js:lle. Skeema luodaan tiedostosta schema.sql (npm run db:init).

-- ============================================================
-- MENU
-- ============================================================

-- Koko ruokalista (Menu.jsx). Järjestys: kategoria, sitten id.
SELECT id, name, name_fi, description, description_fi, category, price,
       image_url, lactose_free, gluten_free, vegan, spicy,
       contains_allergens, is_available
FROM menu_items
ORDER BY category, id;

-- Vain saatavilla olevat annokset.
SELECT id, name, price, category, is_available
FROM menu_items
WHERE is_available = 1
ORDER BY category, id;

-- Yksi annos (SushiDetails.jsx).
SELECT *
FROM menu_items
WHERE id = ?;

-- Kategoriat, joita on olemassa (suodatinpainikkeet).
SELECT DISTINCT category
FROM menu_items
ORDER BY category;

-- ============================================================
-- ORDERS (Cart.jsx -> kassa)
-- ============================================================

-- Uusi tilaus. user_id voi olla NULL, jos tilaaja ei ole kirjautunut.
INSERT INTO orders (user_id, customer_name, phone, address, city, comment, status, total)
VALUES (?, ?, ?, ?, ?, ?, 'new', ?);

-- Tilausrivit. price ja name_snapshot kopioidaan tilaamishetken arvoista,
-- jotta ruokalistan myöhempi muutos ei muuta vanhaa tilausta.
INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price, quantity)
VALUES (?, ?, ?, ?, ?);

-- Tilauksen hinta lasketaan aina riveistä (ei luoteta frontin lähettämään summaan).
SELECT coalesce(sum(price * quantity), 0) AS total
FROM order_items
WHERE order_id = ?;

-- Yksi tilaus riveineen (vahvistussivu / admin).
SELECT o.id, o.customer_name, o.phone, o.address, o.comment,
       o.status, o.total, o.created_at,
       oi.name_snapshot, oi.price, oi.quantity
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
WHERE o.id = ?;

-- Admin: kaikki tilaukset uusin ensin.
SELECT id, customer_name, phone, status, total, created_at
FROM orders
ORDER BY created_at DESC;

-- Admin: tilauksen tilan vaihto (new -> preparing -> ready -> picked_up).
UPDATE orders
SET status = ?
WHERE id = ?;

-- ============================================================
-- USERS / KIRJAUTUMINEN
-- ============================================================

-- Kirjautuminen: hae hash sähköpostilla, vertaa password.js:n verifyPassword-funktiolla.
SELECT id, name, email, password_hash, role
FROM users
WHERE email = ?;

-- Rekisteröityminen.
INSERT INTO users (name, email, password_hash, phone, role)
VALUES (?, ?, ?, ?, 'customer');

-- Onko sähköposti jo käytössä.
SELECT id
FROM users
WHERE email = ?;