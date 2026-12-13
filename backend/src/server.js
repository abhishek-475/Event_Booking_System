require("dotenv").config();
const { connectDB } = require("../config/db");
const { createApp } = require("./app");

async function main() {
    await connectDB(process.env.MONGO_URL, "tickethub");

    const app = createApp({
        jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
        adminEmail: process.env.ADMIN_EMAIL,
    });

    const port = Number(process.env.PORT || 4000);
    app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
}

main().catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
});