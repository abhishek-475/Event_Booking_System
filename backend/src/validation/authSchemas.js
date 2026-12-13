const { z } = require("zod");

const registerSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.string().trim().toLowerCase().email("A valid email is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
    email: z.string().trim().toLowerCase(),
    password: z.string(),
});

module.exports = { registerSchema, loginSchema };

