const { z } = require("zod");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { eventSchema } = require("../validation/eventSchemas");
const { AppError } = require("../errors");
const { validId } = require("../ids");

const seatsSchema = z.object({
    seats: z.number().int().min(1, "seats must be a whole number of at least 1"),
});

/** Escapes regex special characters so user text is matched literally. */
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class EventService {
    async #findOrFail(id) {
        const event = await Event.findById(validId(id));
        if (!event) throw new AppError(404, "Event not found");
        return event;
    }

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

    /** Upcoming events matching the optional filters, soonest first. */
    search(filters) {
        const query = { startsAt: { $gt: new Date() } };

        if (filters.name) {
            query.name = new RegExp(escapeRegex(String(filters.name)), "i");
        }
        if (filters.venue) {
            query.venue = new RegExp(escapeRegex(String(filters.venue)), "i");
        }
        if (filters.category) {
            query.category = new RegExp(`^${escapeRegex(String(filters.category))}$`, "i");
        }

        if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            query.price = {};
            if (filters.minPrice !== undefined) query.price.$gte = Number(filters.minPrice);
            if (filters.maxPrice !== undefined) query.price.$lte = Number(filters.maxPrice);
        }

        const toDate = (value) => {
            const date = new Date(value);
            if (isNaN(date.getTime())) throw new AppError(400, `Invalid date: ${value}`);
            return date;
        };
        if (filters.from) query.startsAt.$gte = toDate(filters.from);
        if (filters.to) query.startsAt.$lte = toDate(filters.to);

        return Event.find(query).sort({ startsAt: 1 });
    }

    async update(id, input) {
        const event = await this.#findOrFail(id);
        const changes = eventSchema.partial().parse(input);
        if (changes.startsAt) changes.startsAt = new Date(changes.startsAt);
        event.set(changes);
        try {
            return await event.save();
        } catch (err) {
            if (err.code === 11000) {
                throw new AppError(409, `Event code "${changes.code}" already exists`);
            }
            throw err;
        }
    }

    /** Deletes the event and all of its bookings, so nothing is left orphaned. */
    async remove(id) {
        const event = await this.#findOrFail(id);
        await Booking.deleteMany({ event: event._id });
        await event.deleteOne();
    }

    async addSeats(id, input) {
        const { seats } = seatsSchema.parse(input);
        validId(id);
        // $inc is atomic, so two admins adding seats at once cannot lose an update.
        const event = await Event.findByIdAndUpdate(
            id,
            { $inc: { seatsAvailable: seats } },
            { new: true }
        );
        if (!event) throw new AppError(404, "Event not found");
        return event;
    }
}

module.exports = { EventService };