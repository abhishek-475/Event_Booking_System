const mongoose = require("mongoose");
const { AppError } = require("./errors");

/** Returns the id if it is a valid MongoDB ObjectId, otherwise throws a 400. */
function validId(id) {
    if (!mongoose.isValidObjectId(id) || String(id).length !== 24) {
        throw new AppError(400, "Invalid id");
    }
    return id;
}

module.exports = { validId };