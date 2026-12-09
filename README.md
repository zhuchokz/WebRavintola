# SushiMania – Sushi Restaurant Ordering and Pickup System

Course TX00EY24-3014 Web Project · team of 4 students

## 1. Team members

| Member | Responsibility                                                              |
| ------ | --------------------------------------------------------------------------- |
| Anna   | Wireframes, site structure and navigation, responsive layouts, menu content |
| Daniel | API endpoints, SQL queries, database updates                                |
| Illia  | Deployment to Azure and Vercel, login and registration                      |
| Niklas | Database, product images and categories, diets and allergens, CSS           |

## 2. Idea and target group

SushiMania is a web app for a sushi restaurant. The customer reads the menu, sees prices,
diets and allergens, and orders food for pickup. The staff updates the menu and handles
orders on their own pages.

The app is useful because the menu is in a database. The staff changes a price without a
developer, and every customer sees the change at once. The server calculates the order
total from the database prices, so a price sent from the browser cannot change the sum.

| Target group    | Need                                                     |
| --------------- | -------------------------------------------------------- |
| Lunch customer  | Sees fast on a phone what is available and what it costs |
| Pickup customer | Sees the selection and the prices before arriving        |
| Staff           | Updates the menu and prices on one screen                |

## 3. Features

**Public pages**

- **Home** (`/`): daily deal, opening hours, location on a map and the lunch special
- **Menu** (`/menu`): the sushi dishes by category (All, Nigiri, Maki, Rolls, Sets).
  Filter by diet (lactose free, gluten free, vegan, spicy) and sort by price or by name
- **Drinks** (`/drinks`): the drinks on their own tab
- **Dish details** (`/menu/:id`): image, description, price, diets and allergens
- **Cart** (`/cart`): change quantities, remove a line, subtotal, 10 % discount for
  orders of 30 € or more, the VAT share (14 % is included in the prices) and the total.
  The cart stays after a page reload
- **Order confirmation** (`/order-success`) after a sent order
- **Register and login** (`/register`, `/login`)
- **Profile** (`/profile`): own details, order history and password change
- **Contact** (`/contact`): address, phone, email and opening hours
- **Language switch**: Finnish and English
- **Privacy policy, Instagram and Facebook**: pages that say the page is under
  construction

**Staff pages**

- **Moderator view** (`/moderator`): all orders and the status change
  (new → preparing → ready → picked up / cancelled)
- **Admin panel** (`/admin`): add, edit and delete a dish, including the image, price,
  diets and availability
- The daily deal editor is in the admin panel. It saves the deal in the browser
  (`localStorage`), not in the database
- Roles are checked in the browser and on the server

**Backend**

- REST API (Express 5) and MariaDB: `users`, `menu_items`, `orders`, `order_items`
- Passwords as bcrypt hashes, login with a JWT token (1 hour)
- An order is created in a transaction. The dish name and price are copied to the order
  line, so a later price change does not change old orders
- Dish images are stored in Vercel Blob
- The seed file makes the same list on every machine: 32 dishes (25 sushi and 7 drinks)
  with the same ids

## 4. Wireframes and demo

- Wireframes: [Figma – UI design](https://www.figma.com/board/KZQkhzzn2JAwfF2RzaIfOl/Untitled?node-id=0-1&t=j8AzXZwVuCpgPO0m-1)
- Demo: <https://sushimania-seven.vercel.app/>
- Task board: <https://trello.com/b/NwpUyzNG/ravintola>

## 5. How to test the app

Open the demo, or run the app locally with section 6. The seed makes two accounts:
`admin@sushimania.fi` (admin) and `asiakas@example.fi` (customer). Ask the team for the
passwords.

1. **Home** – open `/`. You see the daily deal, the opening hours, the map and the lunch
   special. The daily deal follows the weekday, for example −15 % on Wednesday.
2. **Menu** – open `/menu`. Change the category and try the diet filter and the sort.
   Open `/drinks`: the drinks are on their own tab.
3. **Dish details** – click a dish. You see the image, description, price, diets and
   allergens.
4. **Language** – switch between Finnish and English in the header.
5. **Register** – open `/register` and make an account. A different password
   confirmation gives an error message.
6. **Login** – open `/login`. A wrong password gives an error. A correct login shows the
   profile link in the header.
7. **Cart** – add dishes and open `/cart`. Change a quantity, remove a line and check the
   subtotal, the discount, the VAT share and the total. An order of 30 € or more gets
   10 % off. Reload the page: the cart is still there.
8. **Order** – fill in your name and phone number and send the order. You see the
   confirmation page. Log out and send an order as a guest: it works without an account.
9. **Profile** – open `/profile`. Change your details, look at the order history and
   change the password. Log in again with the new password.
10. **Protected pages** – log out and open `/profile` or `/admin`. The app sends you to
    the login page.
11. **Admin panel** – log in as the admin and open `/admin`. Add a dish, change its price,
    then delete it. Check `/menu`: the change shows at once. The daily deal editor saves
    the deal in this browser only.
12. **Moderator view** – open `/moderator`. You see the orders and you can change the
    status of an order. Log in as the customer and open `/admin`: the app does not let
    you in.
13. **Footer** – scroll down. Contact opens `/contact` with the address, phone, email and
    opening hours. Privacy Policy, Instagram and Facebook open a page that says the page
    is under construction.

## 6. How to get started

You need Node.js, Git and a MySQL-compatible database (MariaDB).

    git clone <repository-url>
    cd WebRavintola

    cd frontend && npm install && cd ..
    cd backend  && npm install && cd ..
    cd database && npm install && cd ..

    cp backend/.env.example backend/.env

Fill in `backend/.env`:

    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_NAME=sushimania
    DB_USER=root
    DB_PASSWORD=your-password
    JWT_SECRET=a-long-random-string

Make the tables and the demo data, then start both servers:

    cd backend
    npm run db:reset
    npm run db:check

    cd backend  && npm run dev   # http://localhost:5000
    cd frontend && npm run dev   # http://localhost:5173

Set `SEED_ADMIN_PASSWORD` before `db:reset` if you want your own admin password.

**If something does not work**

| Symptom                  | Fix                                                              |
| ------------------------ | ---------------------------------------------------------------- |
| `ECONNREFUSED`           | The database is not running                                      |
| `Access denied for user` | `backend/.env` is missing or the password is wrong               |
| `Unknown database`       | Run `cd backend && npm run db:reset`                             |
| No dishes on the page    | Set `VITE_API_BASE_URL=http://localhost:5000` in `frontend/.env` |
