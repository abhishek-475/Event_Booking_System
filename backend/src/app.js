const express = require("express");
const { AuthService } = require("./services/authService");
const { ZodError } = require("zod");
const { AppError } = require("./errors");

/** Builds the Express app. Taking config as a parameter lets tests pass their own values. */
function createApp(config) {
    const app = express();
    app.use(express.json());

    const auth = new AuthService(config);

    // --- Auth ---
    app.post("/api/auth/register", async (req, res) => {
        res.status(201).json(await auth.register(req.body));
    });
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

    app.post("/api/auth/login", async (req, res) => {
        res.json(await auth.login(req.body));
    });
    app.post("/api/auth/login", async (req, res) => {
        res.json(await auth.login(req.body));
    });
    return app;
}

module.exports = { createApp };