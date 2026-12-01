-- Sushimania-ruokalista v1: 32 annosta (MariaDB).
--
-- Ajo HeidiSQL:ssä: valitse tietokanta -> File -> Run SQL file -> menu-v1.sql
-- Ajo terminaalista:  cd backend && npm run db:seed   (seed.js ajaa tämän tiedoston)
-- Koko kanta uusiksi: cd backend && npm run db:reset
--
-- Kategoriat: sushit = nigiri | maki | rolls | sets, juomat = drinks (erikseen).
-- contains_allergens: englanniksi, pilkkueroteltu. '' = ei allergeeneja, NULL = ei tiedossa.
-- Hinnat: DECIMAL(6,2), eli 5.00 = 5,00 €.

SET NAMES utf8mb4;

START TRANSACTION;

-- Vanha lista pois. order_items.menu_item_id -> NULL, mutta nimi ja hinta
-- säilyvät rivin snapshotissa, joten vanhat tilaukset eivät muutu.
DELETE FROM menu_items;

-- Id:t alkavat taas yhdestä, jotta lista on jokaisella koneella samannäköinen.
ALTER TABLE menu_items AUTO_INCREMENT = 1;

INSERT INTO menu_items
  (name, name_fi, description, description_fi, category, price,
   lactose_free, gluten_free, vegan, spicy, contains_allergens, is_available)
VALUES
  -- Nigiri (2 kpl / annos)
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

  -- Maki (6 rullaa)
  ('Salmon maki', 'Lohimaki', 'Six rolls with salmon', 'Kuusi rullaa lohella', 'maki', 6.00, 1, 1, 0, 0, 'fish', 1),
  ('Avocado maki', 'Avokado-maki', 'Six rolls with avocado', 'Kuusi rullaa avokadolla', 'maki', 6.00, 1, 1, 1, 0, '', 1),
  ('Tuna maki', 'Tonnikala-maki', 'Six rolls with tuna', 'Kuusi rullaa tonnikalalla', 'maki', 7.00, 1, 1, 0, 0, 'fish', 1),
  ('Cucumber maki', 'Kurkku-maki', 'Six rolls with cucumber', 'Kuusi rullaa kurkulla', 'maki', 6.00, 1, 1, 1, 0, '', 1),

  -- Rollit (8 kpl)
  ('Scampi roll', 'Scampi-roll', 'Scampi tempura, avocado, cream cheese', 'Scampitempura, avokado, tuorejuusto', 'rolls', 12.50, 0, 0, 0, 0, 'gluten,crustaceans,milk,egg', 1),
  ('Salmon roll', 'Lohiroll', 'Cucumber, avocado, onion, grilled salmon', 'Kurkku, avokado, sipuli, grillattu lohi', 'rolls', 13.50, 1, 1, 0, 0, 'fish', 1),
  ('Veggie cheese roll', 'Kasvisjuusto-roll', 'Avocado, cream cheese, cucumber, sesame, mayo', 'Avokado, tuorejuusto, kurkku, seesam, majoneesi', 'rolls', 12.50, 0, 1, 0, 0, 'milk,egg,sesame', 1),
  ('Whitefish roll', 'Siika-roll', 'Scampi tempura, cream cheese, avocado, grilled whitefish', 'Scampitempura, tuorejuusto, avokado, grillattu siika', 'rolls', 14.50, 0, 0, 0, 0, 'gluten,fish,crustaceans,milk,egg', 1),
  ('Eggplant roll', 'Munakoiso-roll', 'Eggplant, vegetable tempura, cream cheese, chili', 'Munakoiso, kasvistempura, tuorejuusto, chili', 'rolls', 14.00, 0, 0, 0, 0, 'gluten,milk,egg', 1),

  -- Setit
  ('Maki set 16 pcs', 'Maki-setti 16 kpl', 'Salmon, tuna, cucumber and avocado maki', 'Lohi-, tonnikala-, kurkku- ja avokado-maki', 'sets', 11.90, 1, 1, 0, 0, 'fish', 1),
  ('Small set 10 pcs', 'Pieni setti 10 kpl', 'Four nigiri and six maki', 'Neljä nigiriä ja kuusi maki', 'sets', 16.00, 0, 0, 0, 0, 'fish,egg,sesame', 1),
  ('Salmon set 14 pcs', 'Lohisetti 14 kpl', 'Salmon nigiri and salmon maki', 'Lohi-nigiri ja lohimaki', 'sets', 19.90, 0, 0, 0, 0, 'fish,egg,sesame', 1),
  ('Vegetarian set 14 pcs', 'Vegaani-setti 14 kpl', 'Vegetarian nigiri and uramaki', 'Kasvisnigiri ja kasvisuramaki', 'sets', 20.00, 1, 0, 0, 0, 'gluten,soy,sesame', 1),
  ('Mixed set 12 pcs', 'Sekasetti 12 kpl', 'Four nigiri and one maki', 'Neljä nigiriä ja yksi maki', 'sets', 20.00, 0, 0, 0, 0, 'gluten,fish,crustaceans,milk,egg', 1),
  ('Nigiri set 16 pcs', 'Nigiri-setti 16 kpl', 'Salmon, tuna and shrimp nigiri', 'Lohi-, tonnikala- ja katkarapu-nigiri', 'sets', 20.90, 1, 1, 0, 0, 'fish,crustaceans', 1),

  -- Juomat (oma kategoria, näytetään erikseen)
  ('Green tea', 'Vihreä tee', 'Hot green tea', 'Kuuma vihreä tee', 'drinks', 3.00, 1, 1, 1, 0, '', 1),
  ('Green tea lemonade', 'Vihreä tee -limunadi', 'Oishi green tea lemonade', 'Oishi vihreä tee -limunadi', 'drinks', 4.00, 1, 1, 1, 0, '', 1),
  ('Hot matcha', 'Kuuma matcha', 'Hot matcha, whisked in water', 'Kuuma matcha, veteen vatkattuna', 'drinks', 4.00, 1, 1, 1, 0, '', 1),
  ('Matcha latte', 'Matcha latte', 'Matcha with milk, hot or iced', 'Matcha maidolla, kuumana tai jäisenä', 'drinks', 6.50, 0, 1, 0, 0, 'milk', 1),
  ('Coke', 'Coca-Cola', 'Coca-Cola 0,33 l', 'Coca-Cola 0,33 l', 'drinks', 3.00, 1, 1, 1, 0, '', 1),
  ('Kombucha', 'Kombucha', 'Kombucha', 'Kombucha', 'drinks', 5.00, 1, 1, 1, 0, '', 1),
  ('Milk 1 l', 'Maito 1 l', 'Valio kevytmaito 1 l', 'Valio kevytmaito 1 l', 'drinks', 3.50, 0, 1, 0, 0, 'milk', 1);

COMMIT;