import { Router } from "express";
import TravelAlert from "../models/TravelAlert";
import { adminMiddleware } from "../middleware/auth";

const router = Router();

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
    const alerts = await TravelAlert.find({}).sort({ date: -1 });
    return res.json(alerts);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve travel alerts." });
  }
});

// @route   GET /api/alerts/gdacs
// @desc    Get real-time global disasters from GDACS API
router.get("/gdacs", async (req, res) => {
  try {
    const apiRes = await fetch("https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?pagesize=20");
    if (!apiRes.ok) {
      throw new Error(`GDACS API responded with status ${apiRes.status}`);
    }
    const data: any = await apiRes.json();
    
    let features = [];
    if (data && data.features) {
      features = data.features;
    } else if (Array.isArray(data)) {
      features = data;
    }
    
    const mappedEvents = features.map((f: any) => {
      const p = f.properties || {};
      const geom = f.geometry || {};
      
      let typeLabel = p.eventtype || "Unknown Disruption";
      if (p.eventtype === "EQ") typeLabel = "Earthquake";
      else if (p.eventtype === "TC") typeLabel = "Tropical Cyclone";
      else if (p.eventtype === "FL") typeLabel = "Flood";
      else if (p.eventtype === "VO") typeLabel = "Volcanic Eruption";
      else if (p.eventtype === "WF") typeLabel = "Wildfire";
      else if (p.eventtype === "DR") typeLabel = "Drought";

      return {
        id: p.eventid ? String(p.eventid) : p.glide || Math.random().toString(),
        eventtype: p.eventtype || "EQ",
        typeLabel,
        name: p.name || `${typeLabel} Alert`,
        description: p.description || p.htmldescription || "No details provided.",
        alertlevel: p.alertlevel || "Green", // Red, Orange, Green
        country: p.country || "Global",
        fromdate: p.fromdate || new Date().toISOString(),
        severity: p.severitydata?.severitytext || (p.severitydata?.severity ? `${p.severitydata.severity} ${p.severitydata.severityunit || ""}` : "Moderate"),
        coordinates: geom.coordinates || [80.7718, 7.8731] // [lon, lat]
      };
    });
    
    return res.json(mappedEvents);
  } catch (error: any) {
    console.error("GDACS fetch failed, using fallback mock data:", error.message);
    const fallback = [
      {
        id: "mock-1",
        eventtype: "EQ",
        typeLabel: "Earthquake",
        name: "Earthquake off Coast of South Asia",
        description: "A minor seismic activity recorded in the Indian Ocean. No tsunami warnings issued.",
        alertlevel: "Green",
        country: "Sri Lanka",
        fromdate: new Date().toISOString(),
        severity: "Magnitude 4.2M, Depth: 10km",
        coordinates: [81.5, 6.2]
      },
      {
        id: "mock-2",
        eventtype: "TC",
        typeLabel: "Tropical Cyclone",
        name: "Tropical Cyclone Warning",
        description: "High winds and storm surges expected along the eastern coast of Sri Lanka.",
        alertlevel: "Orange",
        country: "Sri Lanka",
        fromdate: new Date().toISOString(),
        severity: "Category 1, Wind: 120 km/h",
        coordinates: [81.8, 8.5]
      }
    ];
    return res.json(fallback);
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

    const newAlert = new TravelAlert({
      destinationId: destinationId || "all",
      type,
      title,
      message,
      severity,
      date: new Date().toISOString().split("T")[0]
    });

    await newAlert.save();
    return res.status(201).json(newAlert);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to create alert." });
  }
});

// @route   DELETE /api/alerts
// @desc    Clear simulation alerts and reset to defaults
router.delete("/", async (req, res) => {
  try {
    // Delete all alerts
    await TravelAlert.deleteMany({});
    
    // Seed default alerts back
    const seeded = await TravelAlert.insertMany(initialAlerts);
    return res.json(seeded);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to reset travel alerts." });
  }
});

// @route   DELETE /api/alerts/:id
// @desc    Delete a specific alert by ID
router.delete("/:id", adminMiddleware, async (req, res) => {
  try {
    const alert = await TravelAlert.findByIdAndDelete(req.params.id);
    if (!alert) {
      return res.status(404).json({ error: "Travel alert not found." });
    }
    return res.json({ message: "Travel alert deleted successfully.", id: req.params.id });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to delete travel alert." });
  }
});

export default router;
