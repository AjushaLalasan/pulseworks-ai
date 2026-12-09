const mongoose = require("mongoose");
const os = require("os");
const { MongoMemoryServer } = require("mongodb-memory-server");

const request = require("supertest");
const bcrypt = require("bcryptjs");

const app = require("../app");
const User = require("../models/User");

jest.setTimeout(120000);

let mongoServer;

// --------------------------------------
// DATABASE SETUP
// --------------------------------------

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: {
      os: os,
    },
  });
});

// --------------------------------------
// TEST DATA
// --------------------------------------

const testUser = {
  name: "Test User",
  email: "testuser@gmail.com",
  password: "Test@123",
};

// --------------------------------------
// AUTHENTICATION API TESTS
// --------------------------------------

describe("Authentication API Integration Tests", () => {
  // --------------------------------------
  // CLEANUP BEFORE EACH TEST
  // --------------------------------------

  beforeEach(async () => {
    await User.deleteMany({});
  });

  // --------------------------------------
  // TEST 1: VALID LOGIN
  // --------------------------------------

  test("Should login with valid credentials", async () => {
    const hashedPassword = await bcrypt.hash(testUser.password, 12);

    await User.create({
      name: testUser.name,
      email: testUser.email,
      password: hashedPassword,
      profileImage: "https://example.com/profile.jpg",
    });

    const response = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  // --------------------------------------
  // TEST 2: INVALID PASSWORD
  // --------------------------------------

  test("Should reject login with incorrect password", async () => {
    const hashedPassword = await bcrypt.hash(testUser.password, 12);

    await User.create({
      name: testUser.name,
      email: testUser.email,
      password: hashedPassword,
      profileImage: "https://example.com/profile.jpg",
    });

    const response = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: "WrongPassword",
    });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // --------------------------------------
  // TEST 3: PROTECTED ROUTE
  // --------------------------------------

  test("Should reject access without authentication", async () => {
    const response = await request(app).get("/api/auth/me");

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
