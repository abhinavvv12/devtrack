
const request = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const User = require("../src/models/User");

describe("Authentication API", () => {
  describe("POST /api/auth/register", () => {
    test("should register a new user", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test User",
          email: "testuser@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe("testuser@example.com");
      expect(response.body.token).toBeDefined();
    });

    test("should reject duplicate email registration", async () => {
      await User.create({
        name: "Existing User",
        email: "existing@example.com",
        password: await bcrypt.hash("password123", 10),
      });

      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Another User",
          email: "existing@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
    });

    test("should reject registration without required fields", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          email: "missingname@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await User.create({
        name: "Login User",
        email: "login@example.com",
        password: await bcrypt.hash("password123", 10),
      });
    });

    test("should login with valid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "login@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user.email).toBe("login@example.com");
    });

    test("should reject incorrect password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "login@example.com",
          password: "wrongpassword",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject an unregistered email", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
