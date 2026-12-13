const Booking = require("../models/Booking");
const Event = require("../models/Event");
const { AppError } = require("../errors");
const { validId } = require("../ids");

/** The shape of a booking in API responses. */
const toBooking = (b) => ({
    id: b.id,
    userId: String(b.user),
    eventId: String(b.event),
    tickets: b.tickets,
    totalPrice: b.totalPrice,
    bookedAt: b.bookedAt,
    status: b.status,
});

class BookingService {
    async book(userId, eventId, tickets) {
        const event = await Event.findById(validId(eventId));
        if (!event) throw new AppError(404, "Event not found");

        if (event.startsAt <= new Date()) {
            throw new AppError(400, "This event has already started or passed");
        }
        if (!Number.isInteger(tickets) || tickets < 1) {
            throw new AppError(400, "tickets must be a whole number of at least 1");
        }

        // One atomic step: take the seats only if enough remain.
        // Two people booking at the same moment can never oversell.
        const updated = await Event.findOneAndUpdate(
            { _id: event._id, seatsAvailable: { $gte: tickets } },
            { $inc: { seatsAvailable: -tickets } },
            { new: true }
        );
        if (!updated) {
            throw new AppError(400, "Not enough seats available");
        }

        try {
            // The price is captured now, so later price changes do not affect it.
            const booking = await Booking.create({
                user: userId,
                event: event._id,
                tickets,
                totalPrice: updated.price * tickets,
            });
            return toBooking(booking);
        } catch (err) {
            // The booking could not be saved, so give the seats back.
            await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
            throw err;
        }
    }
}

module.exports = { BookingService };