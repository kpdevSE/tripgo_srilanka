import { Router } from "express";
import Review from "../models/Review";

const router = Router();

// @route   GET /api/reviews
// @desc    Get all reviews or filter by destinationId
router.get("/", async (req, res) => {
  try {
    const { destinationId } = req.query;
    const filter = destinationId ? { destinationId: destinationId as string } : {};
    const reviews = await Review.find(filter).sort({ date: -1 });
    return res.json(reviews);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve reviews." });
  }
});

// @route   GET /api/reviews/:destinationId
// @desc    Get reviews for a destination
router.get("/:destinationId", async (req, res) => {
  try {
    const reviews = await Review.find({ destinationId: req.params.destinationId }).sort({ date: -1 });
    return res.json(reviews);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve destination reviews." });
  }
});

// @route   POST /api/reviews
// @desc    Create a new review
router.post("/", async (req, res) => {
  try {
    const { destinationId, author, rating, comment, verified } = req.body;

    if (!destinationId || !author || !rating || !comment) {
      return res.status(400).json({ error: "Missing required review fields." });
    }

    const newReview = new Review({
      destinationId,
      author,
      rating: Number(rating),
      comment,
      verified: verified || false,
      date: new Date().toISOString().split("T")[0]
    });

    await newReview.save();
    return res.status(201).json(newReview);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to submit review." });
  }
});

export default router;
