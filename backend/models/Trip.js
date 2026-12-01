
const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    destination: {
        type: String,
        required: true
    },
    budget: {
        type: Number,
        required: true,
        min: 0
    },
    mood: String,
    transport: String,
    duration: Number,
    travelDate: Date,
    status: {
        type: String,
        enum: ["upcoming", "completed"],
        default: "upcoming"
    },
    favourite: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Trip", tripSchema);
