"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || "tipgo_srilanka_super_secure_jwt_secret_token_12345";
// @route   POST /api/auth/register
// @desc    Register a new user
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: "Name, email and password are required." });
        }
        const existingUser = await User_1.default.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ error: "Email is already registered." });
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const passwordHash = await bcryptjs_1.default.hash(password, salt);
        const newUser = new User_1.default({
            name,
            email: email.toLowerCase(),
            passwordHash,
            preferences: [],
            savedFavorites: {
                destinations: [],
                accommodations: [],
                activities: [],
            },
            emailAlerts: true
        });
        await newUser.save();
        const token = jsonwebtoken_1.default.sign({ id: newUser._id, email: newUser.email, role: newUser.role }, JWT_SECRET, {
            expiresIn: "7d"
        });
        const userObj = newUser.toObject();
        const { passwordHash: _, ...userSafe } = userObj;
        return res.status(201).json({
            token,
            user: {
                id: userSafe._id,
                name: userSafe.name,
                email: userSafe.email,
                role: userSafe.role,
                profilePicture: userSafe.profilePicture,
                preferences: userSafe.preferences,
                savedFavorites: userSafe.savedFavorites,
                emailAlerts: userSafe.emailAlerts,
                createdAt: userSafe.createdAt
            }
        });
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Registration failed." });
    }
});
// @route   POST /api/auth/login
// @desc    Login user
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }
        const user = await User_1.default.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ error: "Invalid email or password." });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid email or password." });
        }
        const token = jsonwebtoken_1.default.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, {
            expiresIn: "7d"
        });
        const userObj = user.toObject();
        const { passwordHash: _, ...userSafe } = userObj;
        return res.json({
            token,
            user: {
                id: userSafe._id,
                name: userSafe.name,
                email: userSafe.email,
                role: userSafe.role,
                profilePicture: userSafe.profilePicture,
                preferences: userSafe.preferences,
                savedFavorites: userSafe.savedFavorites,
                emailAlerts: userSafe.emailAlerts,
                createdAt: userSafe.createdAt
            }
        });
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Login failed." });
    }
});
// @route   GET /api/auth/profile
// @desc    Get user profile
router.get("/profile", auth_1.authMiddleware, async (req, res) => {
    try {
        const user = await User_1.default.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        const userObj = user.toObject();
        const { passwordHash: _, ...userSafe } = userObj;
        return res.json({
            user: {
                id: userSafe._id,
                name: userSafe.name,
                email: userSafe.email,
                role: userSafe.role,
                profilePicture: userSafe.profilePicture,
                preferences: userSafe.preferences,
                savedFavorites: userSafe.savedFavorites,
                emailAlerts: userSafe.emailAlerts,
                createdAt: userSafe.createdAt
            }
        });
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve profile." });
    }
});
// @route   PUT /api/auth/profile
// @desc    Update user profile
router.put("/profile", auth_1.authMiddleware, async (req, res) => {
    try {
        const { name, preferences, savedFavorites, emailAlerts, profilePicture } = req.body;
        const user = await User_1.default.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        if (name !== undefined)
            user.name = name;
        if (preferences !== undefined)
            user.preferences = preferences;
        if (savedFavorites !== undefined)
            user.savedFavorites = savedFavorites;
        if (emailAlerts !== undefined)
            user.emailAlerts = emailAlerts;
        if (profilePicture !== undefined)
            user.profilePicture = profilePicture;
        await user.save();
        const userObj = user.toObject();
        const { passwordHash: _, ...userSafe } = userObj;
        return res.json({
            user: {
                id: userSafe._id,
                name: userSafe.name,
                email: userSafe.email,
                role: userSafe.role,
                profilePicture: userSafe.profilePicture,
                preferences: userSafe.preferences,
                savedFavorites: userSafe.savedFavorites,
                emailAlerts: userSafe.emailAlerts,
                createdAt: userSafe.createdAt
            }
        });
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to update profile." });
    }
});
// @route   GET /api/auth/users
// @desc    Get all users (Admin only)
router.get("/users", auth_1.adminMiddleware, async (req, res) => {
    try {
        const users = await User_1.default.find({}).sort({ createdAt: -1 });
        return res.json(users);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to retrieve users." });
    }
});
// @route   PUT /api/auth/users/:id
// @desc    Update any user's role or profilePicture (Admin only)
router.put("/users/:id", auth_1.adminMiddleware, async (req, res) => {
    try {
        const { role, profilePicture } = req.body;
        const user = await User_1.default.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        if (role !== undefined) {
            if (role === "admin" || role === "user") {
                user.role = role;
            }
        }
        if (profilePicture !== undefined) {
            user.profilePicture = profilePicture;
        }
        await user.save();
        return res.json(user);
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to update user." });
    }
});
// @route   DELETE /api/auth/users/:id
// @desc    Delete a user (Admin only)
router.delete("/users/:id", auth_1.adminMiddleware, async (req, res) => {
    try {
        if (req.userId === req.params.id) {
            return res.status(400).json({ error: "You cannot delete your own admin account." });
        }
        const deleted = await User_1.default.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: "User not found." });
        }
        return res.json({ message: "User deleted successfully", id: req.params.id });
    }
    catch (error) {
        return res.status(500).json({ error: error.message || "Failed to delete user." });
    }
});
exports.default = router;
