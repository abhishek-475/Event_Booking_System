const mongoose = require("mongoose");

/** Connects to MongoDB. Pass a dbName to choose the database (tests use a temporary one). */
async function connectDB(url, dbName) {
    if (!url) throw new Error("MONGO_URL is not set. Check backend/.env");
    await mongoose.connect(url, {
        dbName,
        serverSelectionTimeoutMS: 8000, // fail in 8 seconds with a clear error, not 30
    });
}

async function disconnectDB() {
    await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };