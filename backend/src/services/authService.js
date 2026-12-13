const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { registerSchema } = require("../validation/authSchemas");

class AuthService {
    constructor(config) {
        this.config = config;
    }

    async register(input) {
        const data = registerSchema.parse(input);
        const passwordHash = await bcrypt.hash(data.password, 10);
        const user = await User.create({
            name: data.name,
            email: data.email,
            passwordHash,
        });
        return { id: user.id, name: user.name, email: user.email, role: user.role };
    }
}

module.exports = { AuthService };