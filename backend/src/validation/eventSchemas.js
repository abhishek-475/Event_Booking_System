const { z } = require("zod");

const eventSchema = z.object({
    code: z.string().trim().min(1),
    name: z.string().trim().min(1),
    venue: z.string().trim().min(1),
    category: z.string().trim().min(1),
    startsAt: z.string().refine((s) => !isNaN(Date.parse(s)), "startsAt must be a valid date-time"),
    price: z.number().min(0),
    seatsAvailable: z.number().int().min(0),
});

module.exports = { eventSchema };