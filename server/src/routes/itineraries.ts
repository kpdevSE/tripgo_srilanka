import { Router, Response } from "express";
import Itinerary from "../models/Itinerary";
import { authMiddleware, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// @route   GET /api/itineraries
// @desc    Get user's itinerary items
router.get("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const items = await Itinerary.find({ user: req.userId }).sort({ day: 1, time: 1 });
    return res.json(items);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve itinerary." });
  }
});

// @route   POST /api/itineraries
// @desc    Add a single itinerary item
router.post("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { day, type, name, details, time } = req.body;

    if (!day || !type || !name) {
      return res.status(400).json({ error: "Day, type, and name are required." });
    }

    const newItem = new Itinerary({
      user: req.userId,
      day,
      type,
      name,
      details: details || "",
      time: time || "09:00 AM"
    });

    await newItem.save();
    return res.status(201).json(newItem);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to add itinerary item." });
  }
});

// @route   PUT /api/itineraries
// @desc    Bulk sync/save the entire itinerary list
router.put("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Items array is required." });
    }

    // Delete existing items for the user
    await Itinerary.deleteMany({ user: req.userId });

    // Format new items to match Mongoose schema
    const formattedItems = items.map((item: any) => ({
      user: req.userId,
      day: item.day,
      type: item.type,
      name: item.name,
      details: item.details || "",
      time: item.time || "09:00 AM"
    }));

    const saved = await Itinerary.insertMany(formattedItems);
    return res.json(saved);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to sync itinerary." });
  }
});

// @route   DELETE /api/itineraries/:id
// @desc    Delete a single itinerary item
router.delete("/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await Itinerary.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!item) {
      return res.status(404).json({ error: "Itinerary item not found." });
    }
    return res.json({ message: "Itinerary item deleted." });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to delete itinerary item." });
  }
});

export default router;
