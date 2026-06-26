import { Router, Response } from "express";
import Booking from "../models/Booking";
import User from "../models/User";
import { authMiddleware, adminMiddleware, AuthenticatedRequest } from "../middleware/auth";
import { sendBookingConfirmation } from "../utils/mail";

const router = Router();

// @route   GET /api/bookings
// @desc    Get user's bookings
router.get("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bookings = await Booking.find({ user: req.userId }).sort({ bookedAt: -1 });
    return res.json(bookings);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve bookings." });
  }
});

// @route   GET /api/bookings/admin
// @desc    Get all bookings (Admin only)
router.get("/admin", adminMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email profilePicture")
      .sort({ bookedAt: -1 });
    return res.json(bookings);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve all bookings." });
  }
});

// @route   POST /api/bookings
// @desc    Create a new booking
router.post("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { tourId, tourTitle, date, time, guests, totalCost, bookingCode } = req.body;

    if (!tourId || !tourTitle || !date || !time || !guests || !totalCost || !bookingCode) {
      return res.status(400).json({ error: "Missing required booking fields." });
    }

    const newBooking = new Booking({
      user: req.userId,
      tourId,
      tourTitle,
      date,
      time,
      guests,
      totalCost,
      bookingCode,
      status: "confirmed"
    });

    await newBooking.save();

    // Send confirmation email in the background
    try {
      const user = await User.findById(req.userId);
      if (user && user.email) {
        sendBookingConfirmation({
          email: user.email,
          name: user.name,
          tourTitle: newBooking.tourTitle,
          date: newBooking.date,
          time: newBooking.time,
          guests: newBooking.guests,
          totalCost: newBooking.totalCost,
          bookingCode: newBooking.bookingCode
        }).catch(mailErr => {
          console.error("[BOOKING ROUTE] Async send email error:", mailErr);
        });
      }
    } catch (userErr) {
      console.error("[BOOKING ROUTE] User fetch for email failed:", userErr);
    }

    return res.status(201).json(newBooking);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to create booking." });
  }
});

export default router;
