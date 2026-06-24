import { Router } from "express";
import ChatMessage from "../models/ChatMessage";
import { adminMiddleware, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// @route   GET /api/chat
// @desc    Get all chat messages
router.get("/", async (req, res) => {
  try {
    // Sort by timestamp desc, or asc depending on frontend.
    // The frontend lists messages, usually prepending new messages. So descending is good.
    const messages = await ChatMessage.find({}).sort({ timestamp: -1 });
    return res.json(messages);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve chat messages." });
  }
});

// @route   POST /api/chat
// @desc    Post a new chat message
router.post("/", async (req, res) => {
  try {
    const { author, role, avatar, message, channel } = req.body;

    if (!author || !message) {
      return res.status(400).json({ error: "Author and message are required." });
    }

    const newMessage = new ChatMessage({
      author,
      role: role || "Traveler",
      avatar: avatar || "🧗",
      message,
      channel: channel || "general",
      timestamp: new Date().toISOString(),
      replies: []
    });

    await newMessage.save();
    return res.status(201).json(newMessage);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to post message." });
  }
});

// @route   POST /api/chat/:id/reply
// @desc    Reply to an existing chat message
router.post("/:id/reply", async (req, res) => {
  try {
    const { author, role, avatar, message } = req.body;

    if (!author || !message) {
      return res.status(400).json({ error: "Author and message are required for reply." });
    }

    const chat = await ChatMessage.findById(req.params.id);
    if (!chat) {
      // Fallback to check by custom string ID
      const customChat = await ChatMessage.findOne({ id: req.params.id });
      if (customChat) {
        customChat.replies.push({
          id: Math.random().toString(36).substring(2, 11),
          author,
          role: role || "Traveler",
          avatar: avatar || "🧗",
          message,
          timestamp: new Date().toISOString()
        });
        await customChat.save();
        return res.json(customChat);
      }
      return res.status(404).json({ error: "Parent chat message not found." });
    }

    chat.replies.push({
      id: Math.random().toString(36).substring(2, 11),
      author,
      role: role || "Traveler",
      avatar: avatar || "🧗",
      message,
      timestamp: new Date().toISOString()
    });

    await chat.save();
    return res.json(chat);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to add reply." });
  }
});

// @route   DELETE /api/chat/:id
// @desc    Delete a chat message (Admin only)
router.delete("/:id", adminMiddleware, async (req: AuthenticatedRequest, res) => {
  try {
    const deleted = await ChatMessage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      // Check custom string ID fallback as well if there's any
      const deletedCustom = await ChatMessage.findOneAndDelete({ id: req.params.id });
      if (deletedCustom) {
        return res.json({ message: "Chat message deleted successfully", id: req.params.id });
      }
      return res.status(404).json({ error: "Chat message not found." });
    }
    return res.json({ message: "Chat message deleted successfully", id: req.params.id });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to delete chat message." });
  }
});

export default router;
