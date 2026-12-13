const jwt = require("jsonwebtoken");
const { AppError } = require("../errors");

/** Requires "Authorization: Bearer <token>" and puts { id, role } on req.user. */
const authenticate = (secret) => (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return next(new AppError(401, "Authentication required"));
    }
    try {
        const payload = jwt.verify(header.slice(7), secret);
        req.user = { id: payload.id, role: payload.role };
        next();
    } catch {
        next(new AppError(401, "Invalid or expired token"));
    }
};

/** Must run after authenticate(). */
const requireAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return next(new AppError(403, "Admin access required"));
    }
    next();
};

module.exports = { authenticate, requireAdmin };