import { Router } from "express";
import Tour from "../models/Tour";

const router = Router();

// @route   GET /api/tours
// @desc    Get all tours
router.get("/", async (req, res) => {
  try {
    const tours = await Tour.find({});
    return res.json(tours);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve tours." });
  }
});

export default router;
