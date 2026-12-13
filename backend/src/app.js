const express = require("express");
const { AuthService } = require("./services/authService");
const { ZodError } = require("zod");
const { AppError } = require("./errors");
const { authenticate } = require("./middleware/auth");

/** Builds the Express app. Taking config as a parameter lets tests pass their own values. */
function createApp(config) {
    const app = express();
    app.use(express.json());

    const auth = new AuthService(config);
    const protect = authenticate(config.jwtSecret);

    // --- Auth ---
    app.post("/api/auth/register", async (req, res) => {
        res.status(201).json(await auth.register(req.body));
    });

    app.post("/api/auth/login", async (req, res) => {
        res.json(await auth.login(req.body));
    });

    // --- Events ---
    // Placeholder so the middleware has a route to protect. We'll replace it with the real events list later.
    app.get("/api/events", protect, async (req, res) => {
        res.json([]);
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