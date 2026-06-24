import { Router } from "express";
import Destination from "../models/Destination";
import { adminMiddleware, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// @route   GET /api/destinations
// @desc    Get all destinations
router.get("/", async (req, res) => {
  try {
    const destinations = await Destination.find({});
    return res.json(destinations);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve destinations." });
  }
});

// @route   GET /api/destinations/:id
// @desc    Get a single destination by custom ID (e.g., 'sigiriya')
router.get("/:id", async (req, res) => {
  try {
    const destination = await Destination.findOne({ id: req.params.id });
    if (!destination) {
      return res.status(404).json({ error: "Destination not found." });
    }
    return res.json(destination);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve destination details." });
  }
});

// @route   POST /api/destinations
// @desc    Create a new destination (Admin only)
router.post("/", adminMiddleware, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      name,
      nameSi,
      nameTa,
      region,
      regionSi,
      regionTa,
      budget,
      category,
      image,
      description,
      descriptionSi,
      descriptionTa,
      highlights,
      highlightsSi,
      highlightsTa,
      priceMin,
      priceMax,
      latitude,
      longitude
    } = req.body;

    if (!name || !region || !budget || !category || !image || !description) {
      return res.status(400).json({ error: "Missing required fields (name, region, budget, category, image, description)." });
    }

    // Auto-generate id from name if not provided
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    // Check if a destination with this ID already exists
    const existing = await Destination.findOne({ id });
    if (existing) {
      return res.status(400).json({ error: `A destination with name '${name}' or ID '${id}' already exists.` });
    }

    const parseArray = (val: any) => {
      if (Array.isArray(val)) return val;
      if (typeof val === "string") return val.split(",").map(s => s.trim()).filter(Boolean);
      return [];
    };

    const parsedHighlights = parseArray(highlights);

    const newDest = new Destination({
      id,
      name,
      nameSi: nameSi || name,
      nameTa: nameTa || name,
      region,
      regionSi: regionSi || region,
      regionTa: regionTa || region,
      budget,
      category,
      image,
      description,
      descriptionSi: descriptionSi || description,
      descriptionTa: descriptionTa || description,
      highlights: parsedHighlights,
      highlightsSi: highlightsSi ? parseArray(highlightsSi) : parsedHighlights,
      highlightsTa: highlightsTa ? parseArray(highlightsTa) : parsedHighlights,
      priceMin: Number(priceMin) || 0,
      priceMax: Number(priceMax) || 0,
      latitude: Number(latitude) || 7.8731,
      longitude: Number(longitude) || 80.7718
    });

    await newDest.save();
    return res.status(201).json(newDest);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to create destination." });
  }
});

// @route   PUT /api/destinations/:id
// @desc    Update an existing destination (Admin only)
router.put("/:id", adminMiddleware, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      name,
      nameSi,
      nameTa,
      region,
      regionSi,
      regionTa,
      budget,
      category,
      image,
      description,
      descriptionSi,
      descriptionTa,
      highlights,
      highlightsSi,
      highlightsTa,
      priceMin,
      priceMax,
      latitude,
      longitude
    } = req.body;

    const dest = await Destination.findOne({ id: req.params.id });
    if (!dest) {
      return res.status(404).json({ error: "Destination not found." });
    }

    if (name) dest.name = name;
    if (nameSi) dest.nameSi = nameSi;
    if (nameTa) dest.nameTa = nameTa;
    if (region) dest.region = region;
    if (regionSi) dest.regionSi = regionSi;
    if (regionTa) dest.regionTa = regionTa;
    if (budget) dest.budget = budget;
    if (category) dest.category = category;
    if (image) dest.image = image;
    if (description) dest.description = description;
    if (descriptionSi) dest.descriptionSi = descriptionSi;
    if (descriptionTa) dest.descriptionTa = descriptionTa;

    const parseArray = (val: any) => {
      if (Array.isArray(val)) return val;
      if (typeof val === "string") return val.split(",").map(s => s.trim()).filter(Boolean);
      return [];
    };

    if (highlights !== undefined) dest.highlights = parseArray(highlights);
    if (highlightsSi !== undefined) dest.highlightsSi = parseArray(highlightsSi);
    if (highlightsTa !== undefined) dest.highlightsTa = parseArray(highlightsTa);

    if (priceMin !== undefined) dest.priceMin = Number(priceMin) || 0;
    if (priceMax !== undefined) dest.priceMax = Number(priceMax) || 0;
    if (latitude !== undefined) dest.latitude = Number(latitude) || 7.8731;
    if (longitude !== undefined) dest.longitude = Number(longitude) || 80.7718;

    await dest.save();
    return res.json(dest);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to update destination." });
  }
});

// @route   DELETE /api/destinations/:id
// @desc    Delete a destination (Admin only)
router.delete("/:id", adminMiddleware, async (req: AuthenticatedRequest, res) => {
  try {
    const deleted = await Destination.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: "Destination not found." });
    }
    return res.json({ message: "Destination deleted successfully", id: req.params.id });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to delete destination." });
  }
});

export default router;
