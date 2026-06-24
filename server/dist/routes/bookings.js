"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Booking_1 = __importDefault(require("../models/Booking"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// @route   GET /api/bookings
// @desc    Get user's bookings
router.get("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const bookings = await Booking_1.default.find({ user: req.userId }).sort({ bookedAt: -1 });
        return res.json(bookings);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve bookings." });
    }
});
// @route   GET /api/bookings/admin
// @desc    Get all bookings (Admin only)
router.get("/admin", auth_1.adminMiddleware, async (req, res) => {
    try {
        const bookings = await Booking_1.default.find()
            .populate("user", "name email profilePicture")
            .sort({ bookedAt: -1 });
        return res.json(bookings);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve all bookings." });
    }
});
// @route   POST /api/bookings
// @desc    Create a new booking
router.post("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const { tourId, tourTitle, date, time, guests, totalCost, bookingCode } = req.body;
        if (!tourId || !tourTitle || !date || !time || !guests || !totalCost || !bookingCode) {
            return res.status(400).json({ error: "Missing required booking fields." });
        }
        const newBooking = new Booking_1.default({
            user: req.userId,
            tourId,
            tourTitle,
            date,
            time,
            guests,
            totalCost,
            bookingCode,
            status: "confirmed"
        });
        await newBooking.save();
        return res.status(201).json(newBooking);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to create booking." });
    }
});
exports.default = router;
