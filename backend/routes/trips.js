
const express = require("express");
const mongoose = require("mongoose");
const Trip = require("../models/Trip");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Save a new trip
router.post("/", async (req, res) => {
    try {
        const {
            destination, budget, mood,
            transport, duration, travelDate
        } = req.body;

        if (
            typeof destination !== "string" ||
            !destination.trim() ||
            typeof budget !== "number" ||
            !Number.isFinite(budget) ||
            budget < 0
        ) {
            return res.status(400).json({
                message: "Invalid destination or budget"
            });
        }

        const trip = await Trip.create({
            userId: req.userId,
            destination,
            budget,
            mood,
            transport,
            duration,
            travelDate
        });

        res.status(201).json(trip);

    } catch (error) {
        res.status(error.name === "ValidationError" ? 400 : 500)
            .json({ message: "Failed to save trip" });
    }
});

// Get all saved trips
router.get("/", async (req, res) => {
    try {
        const trips = await Trip.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        res.json(trips);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch trips"
        });
    }
});

// Update a trip
router.patch("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid trip ID"
            });
        }

        const updates = {};

        if (req.body.status !== undefined) {
            if (!["upcoming", "completed"].includes(req.body.status)) {
                return res.status(400).json({
                    message: "Invalid status"
                });
            }
            updates.status = req.body.status;
        }

        if (req.body.favourite !== undefined) {
            if (typeof req.body.favourite !== "boolean") {
                return res.status(400).json({
                    message: "Invalid favourite value"
                });
            }
            updates.favourite = req.body.favourite;
        }

        const trip = await Trip.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        res.json(trip);

    } catch (error) {
        res.status(500).json({
            message: "Failed to update trip"
        });
    }
});

// Delete a trip
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid trip ID"
            });
        }

        const trip = await Trip.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        res.json({
            message: "Trip deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete trip"
        });
    }
});

module.exports = router;
