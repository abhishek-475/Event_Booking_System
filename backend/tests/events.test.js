require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const request = require("supertest");
const { createApp } = require("../src/app");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";
const ADMIN_EMAIL = "admin@test.com";

const inDays = (d) => new Date(Date.now() + d * 86400000).toISOString();

const validEvent = (overrides = {}) => ({
    code: "EVT-1",
    name: "Rock Night",
    venue: "City Arena",
    category: "concert",
    startsAt: inDays(10),
    price: 500,
    seatsAvailable: 100,
    ...overrides,
});

describe("Events", () => {
    let app, adminToken, userToken;

    const registerAndLogin = async (email) => {
        await request(app).post("/api/auth/register").send({ name: "Tester", email, password: "secret123" });
        const res = await request(app).post("/api/auth/login").send({ email, password: "secret123" });
        return res.body;
    };

    const createEvent = (body, token = adminToken) =>
        request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(body);

    beforeAll(async () => {
        await mongoose.connect(MONGO_URL, {
            dbName: `tickethub_test_${Date.now()}`,
            serverSelectionTimeoutMS: 5000,
        });
        app = createApp({ jwtSecret: "test-secret", adminEmail: ADMIN_EMAIL });
        adminToken = (await registerAndLogin(ADMIN_EMAIL)).token;
        userToken = (await registerAndLogin("user@test.com")).token;
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    it("gives the configured admin email the admin role", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: ADMIN_EMAIL, password: "secret123" });
        expect(res.body.user.role).toBe("admin");
    });

    it("lets an admin create an event", async () => {
        const res = await createEvent(validEvent());
        expect(res.status).toBe(201);
        expect(res.body.code).toBe("EVT-1");
        expect(res.body.id).toBeDefined();
    });

    it("forbids a normal user from creating events with 403", async () => {
        const res = await createEvent(validEvent({ code: "EVT-X" }), userToken);
        expect(res.status).toBe(403);
    });

    it("rejects a duplicate event code with 409", async () => {
        const res = await createEvent(validEvent());
        expect(res.status).toBe(409);
    });

    it("rejects invalid event data with 400", async () => {
        const res = await createEvent(validEvent({ code: "BAD", price: -5 }));
        expect(res.status).toBe(400);
    });

    it("lists only upcoming events, soonest first", async () => {
        await createEvent(validEvent({ code: "PAST", name: "Old Show", startsAt: inDays(-3) }));
        await createEvent(validEvent({ code: "EVT-2", name: "Tech Conf", startsAt: inDays(20) }));

        const res = await request(app).get("/api/events").set("Authorization", `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body.map((e) => e.code)).toEqual(["EVT-1", "EVT-2"]);
    });

    const searchCodes = async (query) => {
        const res = await request(app)
            .get(`/api/events/search?${query}`)
            .set("Authorization", `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        return res.body.map((e) => e.code);
    };

    it("searches by name, ignoring case", async () => {
        expect(await searchCodes("name=tech")).toEqual(["EVT-2"]);
    });

    it("searches by venue", async () => {
        const codes = await searchCodes("venue=arena");
        expect(codes).toEqual(["EVT-1", "EVT-2"]);
    });

    it("searches by category", async () => {
        const codes = await searchCodes("category=Concert");
        expect(codes).toEqual(["EVT-1", "EVT-2"]);
    });

    it("searches by price range", async () => {
        await createEvent(validEvent({ code: "EVT-3", name: "Expo", category: "conference", price: 1500, startsAt: inDays(30) }));
        expect(await searchCodes("minPrice=1000&maxPrice=2000")).toEqual(["EVT-3"]);
    });

    it("searches by date range", async () => {
        const from = encodeURIComponent(inDays(15));
        const to = encodeURIComponent(inDays(25));
        expect(await searchCodes(`from=${from}&to=${to}`)).toEqual(["EVT-2"]);
    });

    it("treats special characters in the search text literally", async () => {
        expect(await searchCodes("name=.*")).toEqual([]);
    });

    const auth = (token) => ({ Authorization: `Bearer ${token}` });

    const idOf = async (code) => {
        const res = await request(app).get("/api/events").set(auth(userToken));
        return res.body.find((e) => e.code === code).id;
    };

    it("lets an admin update only the fields sent", async () => {
        const id = await idOf("EVT-1");
        const res = await request(app)
            .put(`/api/events/${id}`)
            .set(auth(adminToken))
            .send({ price: 650 });
        expect(res.status).toBe(200);
        expect(res.body.price).toBe(650);
        expect(res.body.name).toBe("Rock Night");
    });

    it("forbids a normal user from updating with 403", async () => {
        const id = await idOf("EVT-1");
        const res = await request(app)
            .put(`/api/events/${id}`)
            .set(auth(userToken))
            .send({ price: 1 });
        expect(res.status).toBe(403);
    });

    it("rejects updating to an existing code with 409", async () => {
        const id = await idOf("EVT-1");
        const res = await request(app)
            .put(`/api/events/${id}`)
            .set(auth(adminToken))
            .send({ code: "EVT-2" });
        expect(res.status).toBe(409);
    });

    it("allows an update that keeps the same code", async () => {
        const id = await idOf("EVT-1");
        const res = await request(app)
            .put(`/api/events/${id}`)
            .set(auth(adminToken))
            .send({ code: "EVT-1", venue: "New Arena" });
        expect(res.status).toBe(200);
    });

    it("returns 404 for a missing event and 400 for a bad id", async () => {
        const missing = "64b7f0f2a1b2c3d4e5f60718";
        const a = await request(app)
            .put(`/api/events/${missing}`)
            .set(auth(adminToken))
            .send({ price: 1 });
        const b = await request(app)
            .put("/api/events/abc")
            .set(auth(adminToken))
            .send({ price: 1 });
        expect(a.status).toBe(404);
        expect(b.status).toBe(400);
    });

    it("adds seats (admin only, positive whole number)", async () => {
        const id = await idOf("EVT-1");
        const url = `/api/events/${id}/add-seats`;
        const forbidden = await request(app).post(url).set(auth(userToken)).send({ seats: 5 });
        expect(forbidden.status).toBe(403);

        const ok = await request(app).post(url).set(auth(adminToken)).send({ seats: 50 });
        expect(ok.status).toBe(200);
        expect(ok.body.seatsAvailable).toBe(150);

        const zero = await request(app).post(url).set(auth(adminToken)).send({ seats: 0 });
        expect(zero.status).toBe(400);
    });

    it("deletes an event (admin only)", async () => {
        const id = await idOf("EVT-3");
        const byUser = await request(app).delete(`/api/events/${id}`).set(auth(userToken));
        expect(byUser.status).toBe(403);

        const ok = await request(app).delete(`/api/events/${id}`).set(auth(adminToken));
        expect(ok.status).toBe(204);

        const again = await request(app).delete(`/api/events/${id}`).set(auth(adminToken));
        expect(again.status).toBe(404);
    });
});