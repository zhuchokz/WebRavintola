# SushiMania - Sushi Restaurant

[Open SushiMania page](https://sushimania-seven.vercel.app/)

<img src="./img/homepage.png" alt="SushiMania homepage" width="800">

SushiMania is a web application for browsing a sushi restaurant's menu and placing pickup orders. Customers can explore dishes, check prices and dietary information, and order with or without an account. Restaurant staff can manage the menu and update order statuses.

## Live application

- **Frontend:** [SushiMania](https://sushimania-seven.vercel.app/)
- **Backend API:** [SushiMania API](https://sushimania-d5eye3bcg4ewaca2.denmarkeast-01.azurewebsites.net/)

## 1. Idea and target group

The application brings a restaurant's menu, ordering, and staff tools into one place. Customers can check what is available and what it costs before ordering. Staff can update dishes and process orders without needing a developer to change the website.

| Target group                 | How the application helps                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| People choosing a meal       | Browse dishes and drinks, compare prices, and check dietary information and allergens                     |
| Order customers              | Build an order and see its price before submitting it. Pay and wait for your delivery with built-in timer |
| Restaurant staff (Moderator) | Review incoming orders and keep their statuses up to date. Manage menu.                                   |
| Restaurant administrators    | Manage menu items, prices, availability, and images. Manage users, their roles.                           |

## 2. What the project does

### Customer features

- Browse sushi dishes by category; filter by dietary properties and sort the menu.
- View dish details, images, descriptions, prices, dietary tags, and allergen information.
- Browse drinks separately.
- Add items to a cart, change quantities, remove items, and keep the cart after reloading the page.
- Receive a 10% discount on orders of €30 or more. The displayed prices include 14% VAT.
- Place an order as a guest or while signed in, then view an order confirmation.
- Register, sign in, manage profile details, view order history, and change a password.
- Switch between Finnish and English.
- View the restaurant's contact information, opening hours, and location.

<img src="./img/menu.png" alt="SushiMania menu" width="800">

### Staff features

- **Moderator view:** review orders and update their status, such as new, preparing, ready, picked up, or cancelled.
- **Admin panel:** add, edit, and remove menu items, including their prices, dietary details, availability, and images.
- Customer, moderator, and admin permissions are checked in both the frontend and backend.

<img src="./img/admin.png" alt="SushiMania admin" width="800">

### Backend and data

- The backend calculates order totals from database prices rather than trusting totals sent by the browser.
- Orders store snapshots of dish names and prices, so later menu edits do not change existing orders.
- Passwords are stored as bcrypt hashes. Successful login issues a JWT that expires after one hour.
- The database seed provides sample menu items, users, and an order for local testing.
- Uploaded menu images are stored in Vercel Blob.

## 3. Technology stack and deployment

| Part           | Technology and hosting                                              |
| -------------- | ------------------------------------------------------------------- |
| Frontend       | React, Vite; JavaScript; Deployed on Vercel                         |
| Backend        | Node.js and Express REST API; JavaScript; Deployed on Azure Web App |
| Database       | MySQL; TiDB Cloud, hosted on AWS                                    |
| Image storage  | Vercel Blob                                                         |
| Authentication | JSON Web Tokens (JWT) and bcrypt password hashing                   |

The browser loads the frontend from Vercel. The frontend calls the Express API on Azure, which reads and writes application data in TiDB Cloud. Image uploads from the backend are stored in Vercel Blob.

## 4. Project structure

```text
webravintola/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── controllers/   # API request handlers
│   │   │   ├── models/        # Database queries and data operations
│   │   │   └── routes/        # Express API routes
│   │   ├── middlewares/       # Authentication, authorization, uploads, errors
│   │   ├── tests/             # Backend tests
│   │   ├── app.js             # Express middleware, static files, API and errors
│   │   └── utils/             # Database and storage helpers
│   └── server.js              # Starts the HTTP listener
├── database/
│   ├── schema.sql             # Database schema
│   ├── initialize.sql         # Seed menu data
│   ├── init.js                # Database initialization
│   ├── seed.js                # Sample users, menu, and order
│   └── img/                   # Seed menu images
├── frontend/
│   ├── public/                 # Static assets
│   └── src/
│       ├── components/        # Shared UI components
│       ├── context/           # Authentication, cart, language, and deals
│       ├── pages/             # Customer and staff pages
│       └── utils/             # Frontend utilities, including API client
└── docs/                       # Generated JSDoc documentation
```

## 5. How to test the application

### Test the deployed application (online)

1. Open the [SushiMania frontend](https://sushimania-seven.vercel.app/). Open the [backend API](https://sushimania-d5eye3bcg4ewaca2.denmarkeast-01.azurewebsites.net/) to confirm that the backend responds.
2. On the home page, review the current deal, restaurant information, and location.
3. Open **Menu**. Try the category and dietary filters and sorting options. Open a dish to inspect its details, allergens, and price. Check the separate **Drinks** page as well.
4. Switch the language between Finnish and English.
5. Add dishes to the cart. Change quantities, remove an item, and check the totals. Try an order under €30 and one of €30 or more to check the discount. Reload the page to confirm that the cart remains.
6. Submit a pickup order as a guest. Then register an account, sign in, and submit another order while signed in.
7. Open the profile to edit account details, view order history, and change the password. Sign in again with the new password.
8. Sign out and try opening `/profile`, `/moderator`, and `/admin` directly. Protected pages should require an authorized account.
9. Log in with credentials of staff accounts listed in paragraph 6 (admin or moderator) to check their features as well.
10. With an authorized staff account, open `/moderator` and change an order's status. In `/admin`, add or edit a menu item and check that the change appears in the menu. If image upload is configured, try adding an image too.
11. Change the daily deal in the admin panel and reload the page in the same browser. The deal is browser-local and is not shared with other users.
12. Visit `/contact` and check the address, contact details, opening hours, and map. Privacy Policy, Instagram, and Facebook currently lead to placeholder pages.

Staff accounts for the deployed application are not published here. Ask the project team for authorized test access. Use a local development database for destructive tests; the live application uses shared data.

### Run checks locally

From the project root, run the backend tests:

```sh
cd backend
npm test
```

Run the frontend lint and production build checks:

```sh
cd frontend
npm run lint
npm run build
```

## 6. Get started locally

### Requirements

- Git
- Node.js and npm
- Access to a MySQL-compatible database, such as MariaDB.
- Vercel Blob credentials if you want to test image uploads.
- Digitransit credentials and an OSRM service URL if you want to test delivery ETA/geocoding integrations.

### Install dependencies

Clone the repository and install the backend and frontend dependencies:

```sh
git clone https://github.com/zhuchokz/webravintola.git
cd webravintola

cd backend
npm install
cd ..

cd frontend
npm install
cd ..
```

### Configure environment variables

Copy the example files:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

In PowerShell, use `Copy-Item` instead of `cp` if needed.

Set the database connection and a strong JWT secret in `backend/.env`. Use credentials for a **development/test database**, not production:

```dotenv
DB_HOST=localhost
DB_PORT=1433 (or 3306)
DB_NAME=sushimania_db
DB_USER=your-database-user
DB_PASSWORD=your-database-password
DB_SSL=true
JWT_SECRET=replace-with-a-long-random-secret
```

For local image uploads, also configure `BLOB_READ_WRITE_TOKEN`. To test delivery ETA and geocoding, configure `OSRM_BASE_URL`, `DIGITRANSIT_GEOCODE_URL`, and `DIGITRANSIT_SUBSCRIPTION_KEY`. These integrations are not needed to browse the menu or place a basic order. This app currently contains the code for local image storage, however the API uses the external Blob link to maintain images and the old local one is unused. If you want to check local image uploads, contact the team.

Set the frontend API URL in `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:5000
```

For local development, `frontend/vite.config.js` currently proxies requests to the deployed services. If you want all requests to use your local backend, change the proxy targets to:

```js
server: {
  proxy: {
    '/api': 'http://localhost:5000',
    '/img': 'http://localhost:5000',
    '/uploads': 'http://localhost:5000',
  },
},
```

### Initialize the database with test data

Run [`database/initialize.sql`](./database/initialize.sql) against your development/test MySQL-compatible database using a SQL client such as MySQL Workbench or MariaDB. The script creates the `sushimania_db` database, its tables, 32 menu items, two demo accounts, and a sample order. Make sure `DB_NAME=sushimania_db` in `backend/.env` so the backend connects to the database created by the script.

The script drops and recreates the application tables. **Only run it against a local or test database**; it deletes data in those tables. The demo accounts are for local testing only:

| Role      | Email                     | Password        |
| --------- | ------------------------- | --------------- |
| Admin     | `admin@sushimania.fi`     | `VaihdaTama123` |
| Moderator | `moderator@sushimania.fi` | `VaihdaTama123` |

You can register your own customer account to test customer possibilities.
Do not use these demo credentials in a deployed or shared environment.

### Start the application

Open two terminals from the project root.

Terminal 1 - backend:

```sh
cd backend
npm run dev
```

The backend runs at `http://localhost:5000`.

Terminal 2 - frontend:

```sh
cd frontend
npm run dev
```

Open the local frontend URL printed by Vite (normally `http://localhost:5173`).

## 7. Other links related to the project

- Wireframes: [Figma UI design](https://www.figma.com/board/KZQkhzzn2JAwfF2RzaIfOl/Untitled?node-id=0-1&t=j8AzXZwVuCpgPO0m-1)
- Task board: [Trello](https://trello.com/b/NwpUyzNG/ravintola)
- Frontend documentation: [JSDoc Frontend](https://users.metropolia.fi/~illiav/Sushimania/docs/frontend/)
- Backend documentation: [JSDoc Backend](https://users.metropolia.fi/~illiav/Sushimania/docs/backend/)

## 8. Team and project links

| Member    | Main responsibility                                                          |
| --------- | ---------------------------------------------------------------------------- |
| Anna Z.   | Wireframes, site structure, navigation, responsive layouts, and menu content |
| Daniel M. | API endpoints, SQL queries, and database updates                             |
| Illia V.  | Azure and Vercel deployment, login, and registration                         |
| Niklas W. | Database, product images and categories, dietary information, and CSS        |
