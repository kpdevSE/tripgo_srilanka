"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Itinerary_1 = __importDefault(require("../models/Itinerary"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// @route   GET /api/itineraries
// @desc    Get user's itinerary items
router.get("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const items = await Itinerary_1.default.find({ user: req.userId }).sort({ day: 1, time: 1 });
        return res.json(items);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve itinerary." });
    }
});
// @route   POST /api/itineraries
// @desc    Add a single itinerary item
router.post("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const { day, type, name, details, time } = req.body;
        if (!day || !type || !name) {
            return res.status(400).json({ error: "Day, type, and name are required." });
        }
        const newItem = new Itinerary_1.default({
            user: req.userId,
            day,
            type,
            name,
            details: details || "",
            time: time || "09:00 AM"
        });
        await newItem.save();
        return res.status(201).json(newItem);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to add itinerary item." });
    }
});
// @route   PUT /api/itineraries
// @desc    Bulk sync/save the entire itinerary list
router.put("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const { items } = req.body;
        if (!Array.isArray(items)) {
            return res.status(400).json({ error: "Items array is required." });
        }
        // Delete existing items for the user
        await Itinerary_1.default.deleteMany({ user: req.userId });
        // Format new items to match Mongoose schema
        const formattedItems = items.map((item) => ({
            user: req.userId,
            day: item.day,
            type: item.type,
            name: item.name,
            details: item.details || "",
            time: item.time || "09:00 AM"
        }));
        const saved = await Itinerary_1.default.insertMany(formattedItems);
        return res.json(saved);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to sync itinerary." });
    }
});
// @route   DELETE /api/itineraries/:id
// @desc    Delete a single itinerary item
router.delete("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const item = await Itinerary_1.default.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!item) {
            return res.status(404).json({ error: "Itinerary item not found." });
        }
        return res.json({ message: "Itinerary item deleted." });
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to delete itinerary item." });
    }
});
exports.default = router;
