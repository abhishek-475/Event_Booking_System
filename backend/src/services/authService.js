const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { registerSchema, loginSchema } = require("../validation/authSchemas");
const { AppError } = require("../errors");

class AuthService {
    constructor(config) {
        this.config = config;
    }

    async register(input) {
        const data = registerSchema.parse(input);
        if (await User.exists({ email: data.email })) {
            throw new AppError(409, "Email is already registered");
        }
        const passwordHash = await bcrypt.hash(data.password, 10);
        const role = this.config.adminEmail?.toLowerCase() === data.email ? "admin" : "user";
        const user = await User.create({
            name: data.name,
            email: data.email,
            passwordHash,
            role,
        });
        return { id: user.id, name: user.name, email: user.email, role: user.role };
    }

    async login(input) {
        const { email, password } = loginSchema.parse(input);
        const user = await User.findOne({ email });

        // The same message for "no such user" and "wrong password", so nobody can find out which emails exist.
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            throw new AppError(401, "Invalid email or password");
        }

        const token = jwt.sign({ id: user.id, role: user.role }, this.config.jwtSecret, { expiresIn: "1d" });
        return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
    }
}

module.exports = { AuthService };