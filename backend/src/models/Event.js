const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    code: { 
        type: String, 
        required: true, 
        unique: true, 
        trim: true 
    },
    name: { 
        type: String, 
        required: true, 
        trim: true 
    },
    venue: { 
        type: String, 
        required: true, 
        trim: true 
    },
    category: { 
        type: String, 
        required: true, 
        trim: true 
    },
    startsAt: { 
        type: Date, 
        required: true 
    },
    price: { 
        type: Number, 
        required: true, 
        min: 0 
    },
    seatsAvailable: { 
        type: Number, 
        required: true, 
        min: 0 
    },
});

// Send "id" instead of "_id", and leave out "__v".
eventSchema.set("toJSON", {
    transform: (doc, ret) => ({
        id: ret._id.toString(),
        code: ret.code,
        name: ret.name,
        venue: ret.venue,
        category: ret.category,
        startsAt: ret.startsAt,
        price: ret.price,
        seatsAvailable: ret.seatsAvailable,
    }),
});

module.exports = mongoose.model("Event", eventSchema);