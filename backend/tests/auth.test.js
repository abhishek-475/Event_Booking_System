require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const request = require("supertest");
const { createApp } = require("../src/app");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";

describe("Auth", () => {
    let app;

    beforeAll(async () => {
        await mongoose.connect(MONGO_URL, {
            dbName: `tickethub_test_${Date.now()}`,
            serverSelectionTimeoutMS: 5000,
        });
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
        expect(res.body.passwordHash).toBeUndefined();
    });

    it("rejects a duplicate email with 409", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ name: "Abhi", email: "abhi@test.com", password: "secret123" });

        expect(res.status).toBe(409);
    });

    it("rejects invalid registration data with 400", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ name: "", email: "not-an-email", password: "1" });

        expect(res.status).toBe(400);
    });

    it("logs in and returns a JWT", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: "abhi@test.com", password: "secret123" });

        expect(res.status).toBe(200);
        expect(typeof res.body.token).toBe("string");
        expect(res.body.user.email).toBe("abhi@test.com");
    });

    it("rejects a wrong password with 401", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: "abhi@test.com", password: "wrong" });

        expect(res.status).toBe(401);
    });
});