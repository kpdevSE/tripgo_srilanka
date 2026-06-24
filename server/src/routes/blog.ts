import { Router } from "express";
import BlogPost from "../models/BlogPost";
import User from "../models/User";
import { authMiddleware, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// @route   GET /api/blog
// @desc    Get all blog posts
router.get("/", async (req, res) => {
  try {
    const posts = await BlogPost.find({}).sort({ date: -1 });
    return res.json(posts);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve blog posts." });
  }
});

// @route   GET /api/blog/:id
// @desc    Get a single blog post
router.get("/:id", async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Blog post not found." });
    }
    return res.json(post);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to retrieve blog post." });
  }
});

// @route   POST /api/blog
// @desc    Create a blog post
router.post("/", async (req, res) => {
  try {
    const { title, author, role, snippet, content, category } = req.body;

    if (!title || !author || !content) {
      return res.status(400).json({ error: "Title, author and content are required." });
    }

    const newPost = new BlogPost({
      title,
      author,
      role: role || "Traveler",
      date: new Date().toISOString().split("T")[0],
      snippet: snippet || content.substring(0, 150) + "...",
      content,
      category: category || "General",
      likes: 0,
      comments: []
    });

    await newPost.save();
    return res.status(201).json(newPost);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to create blog post." });
  }
});

// @route   POST /api/blog/:id/like
// @desc    Like a blog post
router.post("/:id/like", async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      const customPost = await BlogPost.findOne({ id: req.params.id });
      if (customPost) {
        customPost.likes += 1;
        await customPost.save();
        return res.json(customPost);
      }
      return res.status(404).json({ error: "Blog post not found." });
    }

    post.likes += 1;
    await post.save();
    return res.json(post);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to like blog post." });
  }
});

// @route   POST /api/blog/:id/comment
// @desc    Add a comment to a blog post
router.post("/:id/comment", authMiddleware, async (req: AuthenticatedRequest, res) => {
  try {
    const { comment } = req.body;
    if (!comment || !comment.trim()) {
      return res.status(400).json({ error: "Comment text is required." });
    }

    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Blog post not found." });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User profile not found." });
    }

    const newComment = {
      author: user.name,
      role: user.role === "admin" ? "Admin" : "Traveler",
      profilePicture: user.profilePicture || "",
      comment: comment.trim(),
      date: new Date().toISOString().split("T")[0]
    };

    post.comments.push(newComment);
    await post.save();

    return res.status(201).json(post);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to add comment." });
  }
});

export default router;
