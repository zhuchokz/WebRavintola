import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcrypt";
import request from "supertest";
import app from "../app.js";
import promisePool, { closePool } from "../utils/db-connection.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Reuse an existing seeded image for multipart upload testing
const sampleImagePath = path.join(
  __dirname,
  "../../../database/img/10_Tofu nigiri.png",
);

const uniqueId = Date.now();
const testCustomer = {
  name: "Jest Customer",
  email: `jest_customer_${uniqueId}@example.com`,
  password: "Password123",
  phone: "0401234567",
};

const testAdmin = {
  name: "Jest Admin",
  email: `jest_admin_${uniqueId}@example.com`,
  password: "AdminPassword123",
};

let customerToken;
let customerId;
let adminToken;
let testAdminId;
let createdMenuItemId;
let createdOrderId;
let uploadedImageFilename;

beforeAll(async () => {
  const passwordHash = await bcrypt.hash(testAdmin.password, 10);
  const [result] = await promisePool.execute(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    [testAdmin.name, testAdmin.email, passwordHash],
  );
  testAdminId = result.insertId;
});

afterAll(async () => {
  // Clean up test data created during the test run
  if (createdOrderId) {
    await promisePool.execute("DELETE FROM orders WHERE id = ?", [
      createdOrderId,
    ]);
  }
  if (createdMenuItemId) {
    await promisePool.execute("DELETE FROM menu_items WHERE id = ?", [
      createdMenuItemId,
    ]);
  }
  if (customerId) {
    await promisePool.execute("DELETE FROM users WHERE id = ?", [customerId]);
  }
  if (testAdminId) {
    await promisePool.execute("DELETE FROM users WHERE id = ?", [testAdminId]);
  }

  // Clean up uploaded test image and thumbnail from backend/uploads/
  if (uploadedImageFilename) {
    const uploadPath = path.join(
      __dirname,
      "../../uploads",
      uploadedImageFilename,
    );
    const thumbPath = `${uploadPath}_thumb.png`;
    fs.rmSync(uploadPath, { force: true });
    fs.rmSync(thumbPath, { force: true });
  }

  await closePool();
});

describe("Auth & User endpoints", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new customer user", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send(testCustomer)
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("user");
      expect(res.body.user.email).toBe(testCustomer.email);
      expect(res.body.user.role).toBe("customer");
      expect(res.body.user).not.toHaveProperty("password_hash");

      customerId = res.body.user.id;
    });

    it("should reject duplicate email registration with 409", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send(testCustomer)
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(409);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should log in the customer and return a JWT token", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: testCustomer.email,
          password: testCustomer.password,
        })
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty("user");
      expect(res.body.token).toBeDefined();

      customerToken = res.body.token;
    });

    it("should reject wrong password with 401", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: testCustomer.email,
          password: "WrongPassword999",
        })
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(401);
    });

    it("should log in the test admin user", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: testAdmin.email,
          password: testAdmin.password,
        })
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(res.body.user.role).toBe("admin");
      expect(res.body.token).toBeDefined();

      adminToken = res.body.token;
    });
  });

  describe("GET /api/users/:id", () => {
    it("should return own profile when authenticated", async () => {
      const res = await request(app)
        .get(`/api/users/${customerId}`)
        .set("Authorization", `Bearer ${customerToken}`)
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(res.body.email).toBe(testCustomer.email);
    });
  });
});

describe("Menu endpoints", () => {
  describe("GET /api/menu & GET /api/menu/categories", () => {
    it("should return a list of menu items", async () => {
      const res = await request(app)
        .get("/api/menu")
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return menu categories", async () => {
      const res = await request(app)
        .get("/api/menu/categories")
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return 404 for a non-existent menu item ID", async () => {
      const res = await request(app)
        .get("/api/menu/999999")
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(404);
    });
  });

  describe("POST, PUT & DELETE /api/menu (Admin)", () => {
    it("should block non-admin customers from creating a menu item (403)", async () => {
      const res = await request(app)
        .post("/api/menu")
        .set("Authorization", `Bearer ${customerToken}`)
        .field("name", "Unauthorized Roll")
        .field("category", "rolls")
        .field("price", "12.50");

      expect(res.statusCode).toBe(403);
    });

    it("should allow admin to create a menu item with image upload (201)", async () => {
      const res = await request(app)
        .post("/api/menu")
        .set("Authorization", `Bearer ${adminToken}`)
        .field("name", `Jest Test Nigiri ${uniqueId}`)
        .field("name_fi", `Jest Testi Nigiri ${uniqueId}`)
        .field("description", "Integration test dish")
        .field("category", "nigiri")
        .field("price", "9.90")
        .attach("image", sampleImagePath);

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("item");
      expect(res.body.item.id).toBeDefined();

      createdMenuItemId = res.body.item.id;
      uploadedImageFilename = res.body.item.image;
    });

    it("should fetch the newly created menu item by ID", async () => {
      const res = await request(app)
        .get(`/api/menu/${createdMenuItemId}`)
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(createdMenuItemId);
    });

    it("should allow admin to update the menu item", async () => {
      const res = await request(app)
        .put(`/api/menu/${createdMenuItemId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ price: 11.5 });

      expect(res.statusCode).toBe(200);
      expect(Number(res.body.item.price)).toBe(11.5);
    });
  });
});

describe("Order endpoints", () => {
  it("should reject an order with empty items array (400)", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({
        customer_name: "Test Buyer",
        phone: "0401112222",
        address: "Testikatu 1, Helsinki",
        items: [],
      })
      .set("Accept", "application/json");

    expect(res.statusCode).toBe(400);
  });

  it("should create a new order for a logged-in customer (201)", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        customer_name: testCustomer.name,
        phone: testCustomer.phone,
        address: "Mannerheimintie 10, Helsinki",
        comment: "Integration test order",
        items: [{ id: createdMenuItemId, quantity: 2 }],
      })
      .set("Accept", "application/json");

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("order");
    expect(res.body.order.id).toBeDefined();

    createdOrderId = res.body.order.id;
  });

  it("should list the order under GET /api/orders/my", async () => {
    const res = await request(app)
      .get("/api/orders/my")
      .set("Authorization", `Bearer ${customerToken}`)
      .set("Accept", "application/json");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((o) => o.id === createdOrderId)).toBe(true);
  });

  it("should allow admin to update order status via PATCH /api/orders/:id/status", async () => {
    const res = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "preparing" })
      .set("Accept", "application/json");

    expect(res.statusCode).toBe(200);
    expect(res.body.order.status).toBe("preparing");
  });

  it("should allow admin to delete the test menu item after order test", async () => {
    if (createdOrderId) {
      await promisePool.execute("DELETE FROM orders WHERE id = ?", [
        createdOrderId,
      ]);
      createdOrderId = null;
    }

    const res = await request(app)
      .delete(`/api/menu/${createdMenuItemId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .set("Accept", "application/json");

    expect(res.statusCode).toBe(200);
    createdMenuItemId = null;
  });
});
