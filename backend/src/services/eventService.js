const Event = require("../models/Event");
const { eventSchema } = require("../validation/eventSchemas");
const { AppError } = require("../errors");

class EventService {
    async create(input) {
        const data = eventSchema.parse(input);
        try {
            return await Event.create({ ...data, startsAt: new Date(data.startsAt) });
        } catch (err) {
            // 11000 is MongoDB's duplicate-key error from the unique index on code.
            if (err.code === 11000) {
                throw new AppError(409, `Event code "${data.code}" already exists`);
            }
            throw err;
        }
    }

    /** Upcoming events only, soonest first. */
    listUpcoming() {
        return Event.find({ startsAt: { $gt: new Date() } }).sort({ startsAt: 1 });
    }
}

module.exports = { EventService };