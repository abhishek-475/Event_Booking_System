const express = require("express");
const { ZodError } = require("zod");
const { AppError } = require("./errors");
const { authenticate, requireAdmin } = require("./middleware/auth");
const { AuthService } = require("./services/authService");
const { EventService } = require("./services/eventService");
const { BookingService } = require("./services/bookingService");

/** Builds the Express app. Taking config as a parameter lets tests pass their own values. */
function createApp(config) {
    const app = express();
    app.use(express.json());

    const auth = new AuthService(config);
    const events = new EventService();
    const bookings = new BookingService();
    const protect = authenticate(config.jwtSecret);

    // --- Auth ---
    app.post("/api/auth/register", async (req, res) => {
        res.status(201).json(await auth.register(req.body));
    });

    app.post("/api/auth/login", async (req, res) => {
        res.json(await auth.login(req.body));
    });

    // --- Events ---
    app.post("/api/events", protect, requireAdmin, async (req, res) => {
        res.status(201).json(await events.create(req.body));
    });

    app.get("/api/events", protect, async (req, res) => {
        res.json(await events.listUpcoming());
    });

    // Keep "/search" above any route that has ":id" in it.
    app.get("/api/events/search", protect, async (req, res) => {
        res.json(await events.search(req.query));
    });

    app.put("/api/events/:id", protect, requireAdmin, async (req, res) => {
        res.json(await events.update(req.params.id, req.body));
    });

    app.delete("/api/events/:id", protect, requireAdmin, async (req, res) => {
        await events.remove(req.params.id);
        res.status(204).end();
    });

    app.post("/api/events/:id/add-seats", protect, requireAdmin, async (req, res) => {
        res.json(await events.addSeats(req.params.id, req.body));
    });

    app.post("/api/events/:id/book", protect, async (req, res) => {
        const booking = await bookings.book(req.user.id, req.params.id, req.body?.tickets);
        res.status(201).json(booking);
    });

    // --- Bookings ---
    app.get("/api/bookings/me", protect, async (req, res) => {
        res.json(await bookings.listForUser(req.user.id));
    });

    app.post("/api/bookings/:id/cancel", protect, async (req, res) => {
        res.json(await bookings.cancel(req.user.id, req.params.id));
    });

    // --- Central error handling (must stay LAST) ---
    app.use((err, req, res, next) => {
        if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
        if (err instanceof ZodError) {
            return res.status(400).json({
                error: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
            });
        }
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    });

    return app;
}

module.exports = { createApp };