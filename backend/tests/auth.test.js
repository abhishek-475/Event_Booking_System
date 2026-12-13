require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const request = require("supertest");
const { createApp } = require("../src/app");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";

describe("Auth", () => {
    let app;

    beforeAll(async () => {
        await mongoose.connect(MONGO_URL, { dbName: `tickethub_test_${Date.now()}` });
        app = createApp({ jwtSecret: "test-secret" });
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    it("registers a new user", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ name: "Abhi", email: "abhi@test.com", password: "secret123" });

        expect(res.status).toBe(201);
        expect(res.body.email).toBe("abhi@test.com");
        expect(res.body.password).toBeUndefined();
    });
});