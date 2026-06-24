"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Tour_1 = __importDefault(require("../models/Tour"));
const router = (0, express_1.Router)();
// @route   GET /api/tours
// @desc    Get all tours
router.get("/", async (req, res) => {
    try {
        const tours = await Tour_1.default.find({});
        return res.json(tours);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve tours." });
    }
});
exports.default = router;
