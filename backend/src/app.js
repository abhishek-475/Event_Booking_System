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

    return app;
}

module.exports = { createApp };