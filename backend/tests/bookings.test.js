require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const request = require("supertest");
const { createApp } = require("../src/app");
const Event = require("../src/models/Event");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";
const ADMIN_EMAIL = "admin@test.com";

const inDays = (d) => new Date(Date.now() + d * 86400000).toISOString();

const validEvent = (overrides = {}) => ({
    code: "EVT-1",
    name: "Rock Night",
    venue: "City Arena",
    category: "concert",
    startsAt: inDays(10),
    price: 200,
    seatsAvailable: 10,
    ...overrides,
});

describe("Bookings", () => {
    let app, adminToken, aliceToken, eventId;

    const auth = (token) => ({ Authorization: `Bearer ${token}` });

    const registerAndLogin = async (email) => {
        await request(app)
            .post("/api/auth/register")
            .send({ name: "Tester", email, password: "secret123" });
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email, password: "secret123" });
        return res.body.token;
    };

    const createEvent = async (overrides) => {
        const res = await request(app)
            .post("/api/events")
            .set(auth(adminToken))
            .send(validEvent(overrides));
        return res.body;
    };

    const book = (id, tickets, token = aliceToken) =>
        request(app)
            .post(`/api/events/${id}/book`)
            .set(auth(token))
            .send({ tickets });

    const seatsLeft = async (id) => (await Event.findById(id)).seatsAvailable;

    beforeAll(async () => {
        await mongoose.connect(MONGO_URL, {
            dbName: `tickethub_test_${Date.now()}`,
            serverSelectionTimeoutMS: 5000,
        });
        app = createApp({ jwtSecret: "test-secret", adminEmail: ADMIN_EMAIL });
        adminToken = await registerAndLogin(ADMIN_EMAIL);
        aliceToken = await registerAndLogin("alice@test.com");
        eventId = (await createEvent()).id;
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    });

    it("books tickets, lowers seats and stores the total price", async () => {
        const res = await book(eventId, 2);
        expect(res.status).toBe(201);
        expect(res.body.tickets).toBe(2);
        expect(res.body.totalPrice).toBe(400);
        expect(res.body.status).toBe("confirmed");
        expect(res.body.eventId).toBe(eventId);
        expect(res.body.bookedAt).toBeDefined();
        expect(await seatsLeft(eventId)).toBe(8);
    });

    it.each([[0], [-1], [1.5], ["2"], [null]])(
        "rejects ticket count %p and leaves seats unchanged",
        async (tickets) => {
            const res = await book(eventId, tickets);
            expect(res.status).toBe(400);
            expect(await seatsLeft(eventId)).toBe(8);
        }
    );

    it("rejects more tickets than seats available", async () => {
        const res = await book(eventId, 9);
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/seats/i);
        expect(await seatsLeft(eventId)).toBe(8);
    });

    it("can sell out an event and then refuses more bookings", async () => {
        expect((await book(eventId, 8)).status).toBe(201);
        expect(await seatsLeft(eventId)).toBe(0);
        expect((await book(eventId, 1)).status).toBe(400);
    });

    it("never oversells when many people book at once", async () => {
        const event = await createEvent({ code: "RACE", seatsAvailable: 5 });
        const attempts = Array.from({ length: 10 }, () => book(event.id, 1));
        const results = await Promise.all(attempts);
        const ok = results.filter((r) => r.status === 201);
        expect(ok).toHaveLength(5);
        expect(await seatsLeft(event.id)).toBe(0);
    });

    it("returns 404 for an unknown event and 400 for a bad id", async () => {
        expect((await book("64b7f0f2a1b2c3d4e5f60718", 1)).status).toBe(404);
        expect((await book("abc", 1)).status).toBe(400);
    });

    it("cannot book an event that has already started", async () => {
        const past = await createEvent({ code: "OLD", startsAt: inDays(-1) });
        const res = await book(past.id, 1);
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/started|passed/i);
    });

    it("requires a login to book", async () => {
        const res = await request(app)
            .post(`/api/events/${eventId}/book`)
            .send({ tickets: 1 });
        expect(res.status).toBe(401);
    });
});