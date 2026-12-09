import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";

// Reuse backend's installed mysql2, bcrypt, and dotenv to seed/clean a temporary E2E admin
const backendRequire = createRequire(
  new URL("../../backend/package.json", import.meta.url),
);
backendRequire("dotenv").config({
  path: new URL("../../backend/.env", import.meta.url),
});
const mysql = backendRequire("mysql2/promise");
const bcrypt = backendRequire("bcrypt");

const uniqueId = Date.now();
const e2eCustomer = {
  name: "Playwright Customer",
  email: `e2e_customer_${uniqueId}@example.com`,
  password: "Password123",
  phone: "0401234567",
  address: "Mannerheimintie 10, Helsinki",
};

const e2eAdmin = {
  name: "Playwright Admin",
  email: `e2e_admin_${uniqueId}@example.com`,
  password: "AdminPassword123",
};

let dbPool;
let seededAdminId;

test.beforeAll(async () => {
  dbPool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  const passwordHash = await bcrypt.hash(e2eAdmin.password, 10);
  const [result] = await dbPool.execute(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    [e2eAdmin.name, e2eAdmin.email, passwordHash],
  );
  seededAdminId = result.insertId;
});

test.afterAll(async () => {
  if (!dbPool) return;

  // Clean up orders and users created during this E2E run
  await dbPool.execute("DELETE FROM orders WHERE customer_name = ?", [
    e2eCustomer.name,
  ]);
  await dbPool.execute("DELETE FROM users WHERE email = ?", [
    e2eCustomer.email,
  ]);
  if (seededAdminId) {
    await dbPool.execute("DELETE FROM users WHERE id = ?", [seededAdminId]);
  }

  await dbPool.end();
});

test.describe("SushiMania End-to-End Flows", () => {
  test("switches UI language between English and Finnish", async ({ page }) => {
    await page.goto("/menu");

    // Switch to Finnish via FI flag button
    await page
      .locator(".lang-switch button")
      .filter({ has: page.locator('img[alt="FI"]') })
      .click();
    await expect(page.locator(".menu-title")).toHaveText(/ruokalista/i);
    await expect(page.locator(".cart-link")).toContainText(/ostoskori/i);

    // Switch back to English via EN flag button
    await page
      .locator(".lang-switch button")
      .filter({ has: page.locator('img[alt="EN"]') })
      .click();
    await expect(page.locator(".menu-title")).toHaveText(/menu/i);
    await expect(page.locator(".cart-link")).toContainText(/cart/i);
  });

  test("browses menu, filters by category name, and views sushi details", async ({
    page,
  }) => {
    await page.goto("/menu");

    const menuCards = page.locator(".menu-card");
    await expect(menuCards.first()).toBeVisible();
    expect(await menuCards.count()).toBeGreaterThan(0);

    // Target category button by its visible label rather than positional index
    const nigiriFilterBtn = page
      .locator(".menu-category-filters")
      .getByRole("button", { name: /nigiri/i });
    await nigiriFilterBtn.click();
    await expect(nigiriFilterBtn).toHaveClass(/active/);

    const firstDishTitle = (
      await menuCards.first().locator(".menu-item-link").textContent()
    ).trim();
    await menuCards.first().click();

    await expect(page).toHaveURL(/\/menu\/\d+/);
    await expect(page.locator(".details-title")).toHaveText(firstDishTitle);
  });

  test("handles cart quantity, 10% discount (>= 30€), item removal, and empty cart state", async ({
    page,
  }) => {
    await page.goto("/menu");

    const firstCard = page.locator(".menu-card").first();
    await expect(firstCard).toBeVisible();
    const dishName = (
      await firstCard.locator(".menu-item-link").textContent()
    ).trim();
    await firstCard.click();

    // Add item to cart from SushiDetails
    await page.locator(".details-add-btn").click();
    await page.goto("/cart");

    const cartCard = page.locator(".cart-item-card").first();
    await expect(cartCard).toBeVisible();
    await expect(cartCard.locator(".cart-item-desc strong")).toHaveText(
      dishName,
    );

    // Increase quantity using '+' button until subtotal reaches at least 30.00 €
    const incrementBtn = cartCard
      .locator(".quantity-controls")
      .getByRole("button", { name: "+" });
    for (let i = 0; i < 5; i++) {
      const subtotalText = await page
        .locator(".summary-row")
        .first()
        .textContent();
      const numericSubtotal = parseFloat(subtotalText.replace(/[^\d.]/g, ""));
      if (numericSubtotal >= 30) break;
      await incrementBtn.click();
    }

    // Verify 10% discount is applied (no longer -0.00 €)
    const discountRow = page.locator(".discount-row");
    await expect(discountRow).not.toContainText("-0.00 €");

    // Remove item and verify empty cart message appears
    await cartCard.locator(".cart-delete-btn").click();
    await expect(page.locator(".cart-empty")).toBeVisible();
  });

  test("validates required delivery details before allowing checkout", async ({
    page,
  }) => {
    await page.goto("/menu");

    const firstCard = page.locator(".menu-card").first();
    await expect(firstCard).toBeVisible();
    await firstCard.click();
    await page.locator(".details-add-btn").click();

    await page.goto("/cart");

    // Fill whitespace-only strings to bypass HTML5 required and trigger Cart.jsx trim() validation
    await page.locator("#name").fill("   ");
    await page.locator("#phone").fill("   ");
    await page.locator("#address").fill("   ");
    await page.locator(".cart-pay-btn").click();

    // Validation error appears and order confirmation does not render
    await expect(
      page.locator('.cart-details-box p[style*="rgb(230, 57, 70)"]'),
    ).toBeVisible();
    await expect(
      page.locator(".cart-details-box h2", { hasText: /#\d+/ }),
    ).toHaveCount(0);
  });

  test("shows an error alert on invalid login and protects restricted routes", async ({
    page,
  }) => {
    // Unauthenticated users are redirected away from /admin and /profile
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login/);

    // Invalid login shows alert banner
    await page.locator("#email").fill("nonexistent_user@example.com");
    await page.locator("#password").fill("WrongPassword123");
    await page.locator(".auth-submit-btn").click();

    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("registers a customer, places an order, and verifies it in Profile order history", async ({
    page,
  }) => {
    // 1. Register on /register
    await page.goto("/register");
    await page.locator("#name").fill(e2eCustomer.name);
    await page.locator("#email").fill(e2eCustomer.email);
    await page.locator("#password").fill(e2eCustomer.password);
    await page.locator("#confirmPassword").fill(e2eCustomer.password);
    await page.locator(".auth-submit-btn").click();

    await expect(page).toHaveURL(/\/login/);

    // 2. Log in on /login
    await page.locator("#email").fill(e2eCustomer.email);
    await page.locator("#password").fill(e2eCustomer.password);
    await page.locator(".auth-submit-btn").click();

    await expect(page).toHaveURL(/\/menu/);

    // 3. Confirm customer role cannot access /admin
    await page.goto("/admin");
    await expect(page).toHaveURL("http://localhost:5173/");

    // 4. Add a dish to cart
    await page.goto("/menu");
    const firstCard = page.locator(".menu-card").first();
    await expect(firstCard).toBeVisible();
    await firstCard.click();
    await page.locator(".details-add-btn").click();

    // 5. Complete checkout on /cart
    await page.goto("/cart");
    await page.locator("#name").fill(e2eCustomer.name);
    await page.locator("#phone").fill(e2eCustomer.phone);
    await page.locator("#address").fill(e2eCustomer.address);
    await page.locator("#comment").fill("Playwright E2E test order");
    await page.locator(".cart-pay-btn").click();

    // Capture the created order number (#123) from the confirmation banner
    const confirmationHeading = page.locator(".cart-details-box h2").first();
    await expect(confirmationHeading).toContainText(/#\d+/);
    const confirmationText = await confirmationHeading.textContent();
    const orderNumberMatch = confirmationText.match(/#\d+/);
    expect(orderNumberMatch).not.toBeNull();
    const createdOrderTag = orderNumberMatch[0];

    // 6. Navigate to /profile and verify the order appears in live OrderHistory
    await page.locator(".profile-link").click();
    await expect(page).toHaveURL(/\/profile/);
    await expect(
      page.locator(".order-number", { hasText: createdOrderTag }),
    ).toBeVisible();
  });

  test("logs in with a real admin account and manages admin dashboard tabs", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.locator("#email").fill(e2eAdmin.email);
    await page.locator("#password").fill(e2eAdmin.password);
    await page.locator(".auth-submit-btn").click();

    await expect(page).toHaveURL(/\/menu/);

    // Admin link is visible in header after real backend JWT login
    const adminLink = page.locator('.header-nav a[href="/admin"]');
    await expect(adminLink).toBeVisible();
    await adminLink.click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator(".dash-title")).toBeVisible();

    // Default active tab loads live menu items from backend
    await expect(page.locator(".dash-tab-btn.active")).toBeVisible();

    // Switch to Users tab by role/text instead of positional index
    const usersTab = page
      .locator(".dash-tabs")
      .getByRole("button", { name: /users|käyttäjät/i });
    await usersTab.click();
    await expect(usersTab).toHaveClass(/active/);
    await expect(page.locator(".users-list")).toBeVisible();

    // Switch to Special Deals tab
    const dealsTab = page
      .locator(".dash-tabs")
      .getByRole("button", { name: /deals|tarjoukset/i });
    await dealsTab.click();
    await expect(dealsTab).toHaveClass(/active/);
  });
});
