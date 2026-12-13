const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const { registerSchema } = require("./validation/authSchema")

function createApp(config) {
    const app = express();
    app.use(express.json());

    app.post("/api/auth/register", async (req, res) => {
        // 1. validate and clean the request body
        const data = registerSchema.parse(req.body);

        // 2. never store the plain password, store a hash
        const passwordHash = await bcrypt.hash(data.password, 10);

        // 3. save the user in MongoDB
        const user = await User.create({
            name: data.name,
            email: data.email,
            passwordHash,
        });

        // 4. respond with safe fields only (no hash)
        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    });

    return app;
}

module.exports = { createApp };