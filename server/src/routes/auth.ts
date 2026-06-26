import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { authMiddleware, adminMiddleware, AuthenticatedRequest } from "../middleware/auth";

const router = Router();
const getJwtSecret = () => process.env.JWT_SECRET || "tipgo_srilanka_super_secure_jwt_secret_token_12345";

// @route   POST /api/auth/register
// @desc    Register a new user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required." });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: "Email is already registered." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({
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

    const token = jwt.sign({ id: newUser._id, email: newUser.email, role: newUser.role }, getJwtSecret(), {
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
        phone: userSafe.phone,
        countryCode: userSafe.countryCode,
        birthday: userSafe.birthday,
        address: userSafe.address,
        nationality: userSafe.nationality,
        createdAt: userSafe.createdAt
      }
    });
  } catch (error: any) {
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

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, getJwtSecret(), {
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
        phone: userSafe.phone,
        countryCode: userSafe.countryCode,
        birthday: userSafe.birthday,
        address: userSafe.address,
        nationality: userSafe.nationality,
        createdAt: userSafe.createdAt
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Login failed." });
  }
});

// @route   GET /api/auth/profile
// @desc    Get user profile
router.get("/profile", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId);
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
        phone: userSafe.phone,
        countryCode: userSafe.countryCode,
        birthday: userSafe.birthday,
        address: userSafe.address,
        nationality: userSafe.nationality,
        createdAt: userSafe.createdAt
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve profile." });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
router.put("/profile", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, preferences, savedFavorites, emailAlerts, profilePicture, email, password, phone, countryCode, birthday, address, nationality } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    if (name !== undefined) user.name = name;
    if (preferences !== undefined) user.preferences = preferences;
    if (savedFavorites !== undefined) user.savedFavorites = savedFavorites;
    if (emailAlerts !== undefined) user.emailAlerts = emailAlerts;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    if (phone !== undefined) user.phone = phone;
    if (countryCode !== undefined) user.countryCode = countryCode;
    if (birthday !== undefined) user.birthday = birthday;
    if (address !== undefined) user.address = address;
    if (nationality !== undefined) user.nationality = nationality;

    // Email update & uniqueness verification
    if (email !== undefined && email.toLowerCase() !== user.email) {
      const emailTaken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.userId } });
      if (emailTaken) {
        return res.status(400).json({ error: "Email is already registered by another traveler." });
      }
      user.email = email.toLowerCase();
    }

    // Password hashing
    if (password !== undefined && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);
    }

    await user.save();

    // Re-sign token with updated email
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, getJwtSecret(), {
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
        phone: userSafe.phone,
        countryCode: userSafe.countryCode,
        birthday: userSafe.birthday,
        address: userSafe.address,
        nationality: userSafe.nationality,
        createdAt: userSafe.createdAt
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to update profile." });
  }
});

// @route   GET /api/auth/users
// @desc    Get all users (Admin only)
router.get("/users", adminMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    return res.json(users);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve users." });
  }
});

// @route   PUT /api/auth/users/:id
// @desc    Update any user's role or profilePicture (Admin only)
router.put("/users/:id", adminMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { role, profilePicture } = req.body;
    const user = await User.findById(req.params.id);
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
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to update user." });
  }
});

// @route   DELETE /api/auth/users/:id
// @desc    Delete a user (Admin only)
router.delete("/users/:id", adminMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.userId === req.params.id) {
      return res.status(400).json({ error: "You cannot delete your own admin account." });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "User not found." });
    }
    return res.json({ message: "User deleted successfully", id: req.params.id });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to delete user." });
  }
});

export default router;
