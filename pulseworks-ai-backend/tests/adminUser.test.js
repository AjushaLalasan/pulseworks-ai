const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const os = require("os");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

const app = require("../app");
const User = require("../models/User");
const Activity = require("../models/Activity");

jest.setTimeout(120000);

let mongoServer;
let admin;
let adminToken;

const API_URL = "/api/admin/users";

// --------------------------------------
// DATABASE AND ADMIN SETUP
// --------------------------------------

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: {
      os: os,
    },
  });

  const hashedPassword = await bcrypt.hash("Admin@123", 12);

  admin = await User.create({
    name: "Test Admin",
    email: "admin@test.com",
    password: hashedPassword,
    role: "admin",
    isActive: true,
  });

  adminToken = jwt.sign(
    {
      id: admin._id.toString(),
      role: admin.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
      issuer: "pulseworks-api",
      audience: "pulseworks-client",
    },
  );
});

// --------------------------------------
// CLEANUP BEFORE EACH TEST
// --------------------------------------

beforeEach(async () => {
  if (!admin) return;

  await User.deleteMany({
    _id: { $ne: admin._id },
  });

  await Activity.deleteMany({});
});

// --------------------------------------
// TEST DATA HELPER
// --------------------------------------

const createTestUser = async (overrides = {}) => {
  const hashedPassword = await bcrypt.hash("User@123", 12);

  return User.create({
    name: "Test User",
    email: "user@test.com",
    password: hashedPassword,
    role: "user",
    isActive: true,
    ...overrides,
  });
};

// --------------------------------------
// ADMIN AUTHENTICATION HELPER
// --------------------------------------

const adminRequest = (method, url) => {
  return request(app)[method](url).set("Cookie", `token=${adminToken}`);
};

// --------------------------------------
// ADMIN USER CRUD TESTS
// --------------------------------------

describe("Admin User Management API", () => {
  test("GET /api/admin/users - should return all users", async () => {
    await createTestUser();

    const response = await adminRequest("get", API_URL);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.users).toHaveLength(2);
  });

  test("POST /api/admin/users - should create a new user", async () => {
    const response = await adminRequest("post", API_URL).send({
      name: "New User",
      email: "newuser@test.com",
      password: "User@123",
      role: "user",
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    const createdUser = await User.findOne({
      email: "newuser@test.com",
    });

    expect(createdUser).not.toBeNull();
    expect(createdUser.name).toBe("New User");
  });

  test("POST /api/admin/users - should reject duplicate email", async () => {
    await createTestUser();

    const response = await adminRequest("post", API_URL).send({
      name: "Another User",
      email: "user@test.com",
      password: "User@123",
      role: "user",
    });

    expect(response.statusCode).toBe(409);
  });

  test("GET /api/admin/users/:id - should return a user", async () => {
    const user = await createTestUser();

    const response = await adminRequest("get", `${API_URL}/${user._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe("user@test.com");
  });

  test("PUT /api/admin/users/:id - should update user details", async () => {
    const user = await createTestUser();

    const response = await adminRequest("put", `${API_URL}/${user._id}`).send({
      name: "Updated User",
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const updatedUser = await User.findById(user._id);

    expect(updatedUser.name).toBe("Updated User");
  });

  test("PATCH /api/admin/users/:id/status - should deactivate a user", async () => {
    const user = await createTestUser();

    const response = await adminRequest(
      "patch",
      `${API_URL}/${user._id}/status`,
    ).send({
      isActive: false,
    });

    expect(response.statusCode).toBe(200);

    const updatedUser = await User.findById(user._id);

    expect(updatedUser.isActive).toBe(false);
  });

  test("DELETE /api/admin/users/:id - should delete a user", async () => {
    const user = await createTestUser();

    const response = await adminRequest("delete", `${API_URL}/${user._id}`);

    expect(response.statusCode).toBe(200);

    const deletedUser = await User.findById(user._id);

    expect(deletedUser).toBeNull();
  });

  test("GET /api/admin/users - should reject requests without authentication", async () => {
    const response = await request(app).get(API_URL);

    expect(response.statusCode).toBe(401);
  });
});

// --------------------------------------
// DATABASE CLEANUP
// --------------------------------------

afterAll(async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  } finally {
    if (mongoServer) {
      await mongoServer.stop();
      mongoServer = null;
    }
  }
});
