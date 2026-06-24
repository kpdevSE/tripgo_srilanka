"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
// Load env variables first
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const db_1 = require("./config/db");
// Import Routes
const auth_1 = __importDefault(require("./routes/auth"));
const destinations_1 = __importDefault(require("./routes/destinations"));
const tours_1 = __importDefault(require("./routes/tours"));
const bookings_1 = __importDefault(require("./routes/bookings"));
const itineraries_1 = __importDefault(require("./routes/itineraries"));
const blog_1 = __importDefault(require("./routes/blog"));
const reviews_1 = __importDefault(require("./routes/reviews"));
const chat_1 = __importDefault(require("./routes/chat"));
const alerts_1 = __importDefault(require("./routes/alerts"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Connect to MongoDB
(0, db_1.connectDB)();
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: "5mb" }));
app.use(express_1.default.urlencoded({ limit: "5mb", extended: true }));
// Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});
// Routes Mounting
app.use("/api/auth", auth_1.default);
app.use("/api/destinations", destinations_1.default);
app.use("/api/tours", tours_1.default);
app.use("/api/bookings", bookings_1.default);
app.use("/api/itineraries", itineraries_1.default);
app.use("/api/blog", blog_1.default);
app.use("/api/reviews", reviews_1.default);
app.use("/api/chat", chat_1.default);
app.use("/api/alerts", alerts_1.default);
// Base Route
app.get("/", (req, res) => {
    res.send("TipGo Sri Lanka Travel Platform API is running...");
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong on the server." });
});
// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
