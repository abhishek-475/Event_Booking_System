const Booking = require("../models/Booking");
const Event = require("../models/Event");
const { AppError } = require("../errors");
const { validId } = require("../ids");

/** The shape of a booking in API responses. */
const toBooking = (b) => ({
    id: b.id,
    userId: String(b.user),
    eventId: String(b.event._id ?? b.event),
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
        const updated = await Event.findOneAndUpdate(
            { _id: event._id, seatsAvailable: { $gte: tickets } },
            { $inc: { seatsAvailable: -tickets } },
            { new: true }
        );
        if (!updated) {
            throw new AppError(400, "Not enough seats available");
        }

        try {
            const booking = await Booking.create({
                user: userId,
                event: event._id,
                tickets,
                totalPrice: updated.price * tickets,
            });
            return toBooking(booking);
        } catch (err) {
            await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
            throw err;
        }
    }

    /** The logged-in user's bookings, newest first, with event details. */
    async listForUser(userId) {
        const bookings = await Booking.find({ user: userId })
            .sort({ bookedAt: -1, _id: -1 })
            .populate("event");
        const now = new Date();
        return bookings
            .filter((b) => b.event)
            .map((b) => ({
                ...toBooking(b),
                event: {
                    name: b.event.name,
                    venue: b.event.venue,
                    startsAt: b.event.startsAt,
                    code: b.event.code,
                },
                canCancel: b.status === "confirmed" && b.event.startsAt > now,
            }));
    }

    async cancel(userId, bookingId) {
        const booking = await Booking.findById(validId(bookingId));
        if (!booking) throw new AppError(404, "Booking not found");
        if (String(booking.user) !== String(userId)) {
            throw new AppError(403, "You can only cancel your own bookings");
        }
        if (booking.status === "cancelled") {
            throw new AppError(400, "Booking is already cancelled");
        }

        const event = await Event.findById(booking.event);
        if (!event || event.startsAt <= new Date()) {
            throw new AppError(400, "Cannot cancel after the event has started");
        }

        // Atomic flip confirmed -> cancelled. If two cancels race, only one wins,
        // so the seats are returned exactly once.
        const cancelled = await Booking.findOneAndUpdate(
            { _id: booking._id, status: "confirmed" },
            { status: "cancelled" },
            { new: true }
        );
        if (!cancelled) {
            throw new AppError(400, "Booking is already cancelled");
        }
        await Event.updateOne({ _id: booking.event }, { $inc: { seatsAvailable: booking.tickets } });
        return toBooking(cancelled);
    }
}

module.exports = { BookingService };