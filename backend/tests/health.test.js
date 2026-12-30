import request from "supertest";
import app from "../src/app.js";

describe("Health Check API", () => {

  test("GET /api/health should return 200", async () => {

    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: "LSMS Backend is running"
    });

  });

});