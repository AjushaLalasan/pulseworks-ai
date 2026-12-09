const request = require("supertest");
const app = require("../app");

describe("PulseWorks API Health Check", () => {
  test("GET / should return API running message", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);

    expect(response.body.success).toBe(true);

    expect(response.body.message).toBe("PulseWorks API is running");
  });
});
