require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const request = require("supertest");
const { createApp } = require("../src/app");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";

describe("Auth middleware", () => {
    let app, token;

    beforeAll(async () => {
        await mongoose.connect(MONGO_URL, {
            dbName: `tickethub_test_${Date.now()}`,
            serverSelectionTimeoutMS: 5000,
        });
        app = createApp({ jwtSecret: "test-secret" });

        await request(app)
            .post("/api/auth/register")
            .send({ name: "Abhi", email: "abhi@test.com", password: "secret123" });
        const login = await request(app)
            .post("/api/auth/login")
            .send({ email: "abhi@test.com", password: "secret123" });
        token = login.body.token;
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    it("rejects a request without a token with 401", async () => {
        const res = await request(app).get("/api/events");
        expect(res.status).toBe(401);
    });

    it("rejects an invalid token with 401", async () => {
        const res = await request(app)
            .get("/api/events")
            .set("Authorization", "Bearer not-a-real-token");
        expect(res.status).toBe(401);
    });

    it("allows a request with a valid token", async () => {
        const res = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});