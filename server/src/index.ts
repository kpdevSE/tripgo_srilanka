import dotenv from "dotenv";
// Load env variables first
const envResult = dotenv.config();
console.log("[SERVER START] dotenv config result:", envResult);
console.log("[SERVER START] Current working directory:", process.cwd());
console.log("[SERVER START] GEMINI_API_KEY exists?", !!process.env.GEMINI_API_KEY);

import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";

// Import Routes
import authRoutes from "./routes/auth";
import destinationRoutes from "./routes/destinations";
import tourRoutes from "./routes/tours";
import bookingRoutes from "./routes/bookings";
import itineraryRoutes from "./routes/itineraries";
import blogRoutes from "./routes/blog";
import reviewRoutes from "./routes/reviews";
import chatRoutes from "./routes/chat";
import alertRoutes from "./routes/alerts";
import aiRoutes from "./routes/ai";

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ limit: "5mb", extended: true }));

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Routes Mounting
app.use("/api/auth", authRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/tours", tourRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/itineraries", itineraryRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/ai", aiRoutes);

// Base Route
app.get("/", (req, res) => {
  res.send("TipGo Sri Lanka Travel Platform API is running...");
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
