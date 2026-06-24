"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TravelAlert_1 = __importDefault(require("../models/TravelAlert"));
const router = (0, express_1.Router)();
// Initial premium default alerts (imported/mirrored here for seeding & resetting)
const initialAlerts = [
    {
        destinationId: "ella",
        type: "weather",
        title: "Heavy Rainfall Advisory",
        message: "Active monsoon conditions around Ella Rock and Ravana Falls. Hiking paths are muddy and slippery. Guides are strongly advised.",
        severity: "warning",
        date: new Date().toISOString().split("T")[0]
    },
    {
        destinationId: "all",
        type: "road",
        title: "Ella Odyssey Train Delay",
        message: "Scheduled track maintenance on Kandy-Ella railway line. Expect 30-45 minutes delays on afternoon trains this week.",
        severity: "info",
        date: new Date().toISOString().split("T")[0]
    }
];
// @route   GET /api/alerts
// @desc    Get all alerts
router.get("/", async (req, res) => {
    try {
        const alerts = await TravelAlert_1.default.find({}).sort({ date: -1 });
        return res.json(alerts);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve travel alerts." });
    }
});
// @route   POST /api/alerts
// @desc    Simulate/create a travel alert
router.post("/", async (req, res) => {
    try {
        const { destinationId, type, title, message, severity } = req.body;
        if (!type || !title || !message || !severity) {
            return res.status(400).json({ error: "Missing alert simulation details." });
        }
        const newAlert = new TravelAlert_1.default({
            destinationId: destinationId || "all",
            type,
            title,
            message,
            severity,
            date: new Date().toISOString().split("T")[0]
        });
        await newAlert.save();
        return res.status(201).json(newAlert);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to create alert." });
    }
});
// @route   DELETE /api/alerts
// @desc    Clear simulation alerts and reset to defaults
router.delete("/", async (req, res) => {
    try {
        // Delete all alerts
        await TravelAlert_1.default.deleteMany({});
        // Seed default alerts back
        const seeded = await TravelAlert_1.default.insertMany(initialAlerts);
        return res.json(seeded);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to reset travel alerts." });
    }
});
exports.default = router;
