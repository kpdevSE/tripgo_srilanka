"use client";

import React, { useState, useEffect } from "react";
import { BlogPost, initialBlogPosts, BlogComment } from "@/utils/mockData";
import { useAuth } from "@/context/AuthContext";
import { Language, translations } from "@/utils/languages";
import { useNotification } from "@/context/NotificationContext";

interface BlogSectionProps {
  language: Language;
}

export default function BlogSection({ language }: BlogSectionProps) {
  const { user, token } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  // Blog states
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Culture");
  const [formSnippet, setFormSnippet] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formAuthor, setFormAuthor] = useState("");

  // Detailed view states
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  // AI Post Takeaways states and functions
  const [takeaways, setTakeaways] = useState<string>("");
  const [loadingTakeaways, setLoadingTakeaways] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  useEffect(() => {
    setTakeaways("");
  }, [selectedPost]);

  const handleFetchTakeaways = async () => {
    if (!selectedPost) return;
    setLoadingTakeaways(true);
    try {
      const prompt = `Summarize the following blog post article into exactly 3 short, punchy bulleted sentences.
Title: ${selectedPost.title}
Author: ${selectedPost.author}
Category: ${selectedPost.category}
Content: ${selectedPost.content}

Return ONLY the 3 bulleted sentences, no extra introduction or explanation. Keep it extremely brief and high quality. Do not use raw single quotes in JSX.`;

      console.log("[FRONTEND BLOG SECTION AI TAKEAWAYS] Request Prompt:", prompt);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: prompt })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND BLOG SECTION AI TAKEAWAYS] Response Success:", data);
        setTakeaways(data.response);
        setShowReceiptModal(true);
      } else {
        console.error("[FRONTEND BLOG SECTION AI TAKEAWAYS] Server Error Status:", res.status);
        setTakeaways("Failed to retrieve takeaways.");
      }
    } catch (err) {
      console.error("[FRONTEND BLOG SECTION AI TAKEAWAYS] Error occurred:", err);
      setTakeaways("Error connecting to AI helper.");
    } finally {
      setLoadingTakeaways(false);
    }
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/blog");
        if (res.ok) {
          const data = await res.json();
          const formatted = data.map((p: any) => ({
            ...p,
            id: p._id || p.id
          }));
          setPosts(formatted);
        } else {
          const stored = localStorage.getItem("tipgo_blog_posts");
          setPosts(stored ? JSON.parse(stored) : initialBlogPosts);
        }
      } catch (err) {
        console.error("Error fetching blog posts:", err);
        const stored = localStorage.getItem("tipgo_blog_posts");
        setPosts(stored ? JSON.parse(stored) : initialBlogPosts);
      }
    };
    fetchPosts();
  }, []);

  const handleLikePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/blog/${postId}/like`, { method: "POST" });
      if (res.ok) {
        const updatedPost = await res.json();
        setPosts(posts.map((p) => (p.id === postId ? { ...p, likes: updatedPost.likes } : p)));
      } else {
        // Fallback local update
        setPosts(posts.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p)));
      }
    } catch (err) {
      console.error("Error liking post:", err);
      setPosts(posts.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p)));
    }
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();

    const authorName = user ? user.name : formAuthor || "Guest Blogger";
    const authorRole = user ? "Verified Traveler" : "Travel Blogger";

    const postData = {
      title: formTitle,
      author: authorName,
      role: authorRole,
      category: formCategory,
      snippet: formSnippet,
      content: formContent,
    };

    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(postData),
      });

      if (res.ok) {
        const savedPost = await res.json();
        const formatted = {
          ...savedPost,
          id: savedPost._id || savedPost.id,
        };
        setPosts([formatted, ...posts]);
        showToast("Blog article published successfully!", "success");
      } else {
        showToast("Error publishing blog post", "error");
      }
    } catch (err) {
      console.error("Error publishing post:", err);
      // Fallback local post
      const newPost: BlogPost = {
        id: Math.random().toString(36).substr(2, 9),
        title: formTitle,
        author: authorName,
        role: authorRole,
        date: new Date().toISOString().split("T")[0],
        category: formCategory,
        snippet: formSnippet,
        content: formContent,
        likes: 0,
        comments: []
      };
      setPosts([newPost, ...posts]);
      showToast("Blog article created locally.", "info");
    }

    // Reset Form
    setFormTitle("");
    setFormSnippet("");
    setFormContent("");
    setFormAuthor("");
    setShowAddForm(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;
    if (!newCommentText.trim()) {
      showToast("Comment text cannot be empty.", "warning");
      return;
    }

    setCommentSubmitting(true);
    try {
      const postId = selectedPost.id || selectedPost._id;
      const res = await fetch(`/api/blog/${postId}/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ comment: newCommentText })
      });

      const data = await res.json();
      if (res.ok) {
        showToast("Comment added successfully!", "success");
        setNewCommentText("");
        const updatedPost = {
          ...data,
          id: data._id || data.id
        };
        setSelectedPost(updatedPost);
        setPosts(posts.map(p => p.id === updatedPost.id ? updatedPost : p));
      } else {
        showToast(data.error || "Failed to add comment.", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to add comment.", "error");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const categories = ["all", "Transport", "Food", "Adventure", "Culture", "General"];

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || post.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      {selectedPost ? (
        /* Blog Details Page */
        <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
          {/* Back button */}
          <button
            onClick={() => setSelectedPost(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors pb-2 cursor-pointer"
          >
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Feed</span>
          </button>

          {/* Article Card */}
          <div className="bg-card-bg border border-border-custom rounded-2xl p-6 md:p-8 space-y-6 shadow-xs">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span className="bg-primary/10 text-primary dark:text-emerald-450 font-bold px-2.5 py-1 rounded-lg">
                  {selectedPost.category}
                </span>
                <span>{selectedPost.date}</span>
              </div>

              <h2 className="text-2xl md:text-3xl font-black leading-tight text-slate-850 dark:text-white">
                {selectedPost.title}
              </h2>

              {/* Author header info */}
              <div className="flex items-center gap-3 pt-1">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-base border border-border-custom">
                  {selectedPost.author.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200">{selectedPost.author}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{selectedPost.role}</p>
                </div>
              </div>
            </div>

            {/* AI Post Takeaways */}
            <div className="bg-primary/5 border border-primary/10 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <span>AI Key Takeaways</span>
                </span>
                <div className="flex gap-1.5">
                  {takeaways && (
                    <button
                      type="button"
                      onClick={() => setShowReceiptModal(true)}
                      className="text-[9px] bg-slate-800 hover:bg-slate-900 text-white px-2 py-0.5 rounded transition-colors font-bold cursor-pointer flex items-center gap-1"
                    >
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>View Receipt</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleFetchTakeaways}
                    disabled={loadingTakeaways}
                    className="text-[9px] bg-primary text-white px-2 py-0.5 rounded hover:bg-primary-hover transition-colors font-bold cursor-pointer"
                  >
                    {loadingTakeaways ? "Summarizing..." : takeaways ? "Recalculate" : "Generate Takeaways"}
                  </button>
                </div>
              </div>
              {loadingTakeaways ? (
                <div className="h-4 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                </div>
              ) : takeaways ? (
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-1 max-h-24 overflow-y-auto whitespace-pre-line">
                  {takeaways}
                </div>
              ) : (
                <p className="text-[10px] text-slate-450 leading-relaxed pl-1">
                  Click the button to get 3 bulleted key takeaways from this article using Gemini.
                </p>
              )}
            </div>

            {/* Content */}
            <div className="text-slate-655 dark:text-slate-350 text-sm md:text-base leading-relaxed space-y-4 whitespace-pre-line border-t border-border-custom pt-6">
              {selectedPost.content}
            </div>

            {/* Likes count & Like Button */}
            <div className="flex justify-between items-center pt-4 border-t border-border-custom text-xs">
              <button
                onClick={() => handleLikePost(selectedPost.id || selectedPost._id!)}
                className="flex items-center gap-1.5 text-slate-500 hover:text-red-500 font-bold transition-all px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-border-custom cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-red-500 fill-current" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span>{selectedPost.likes} Likes</span>
              </button>
            </div>
          </div>

          {/* Comments Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Comments ({selectedPost.comments?.length || 0})
            </h3>

            {/* Comments List */}
            <div className="space-y-3">
              {!selectedPost.comments || selectedPost.comments.length === 0 ? (
                <div className="bg-card-bg border border-border-custom rounded-2xl p-6 text-center text-slate-500 text-xs">
                  No comments yet. Be the first to share your thoughts on this story!
                </div>
              ) : (
                selectedPost.comments.map((comment, index) => (
                  <div key={index} className="bg-card-bg border border-border-custom rounded-2xl p-4 flex gap-3 shadow-xs">
                    {comment.profilePicture ? (
                      <img
                        src={comment.profilePicture}
                        alt={comment.author}
                        className="w-8 h-8 rounded-lg object-cover shrink-0 border border-border-custom"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0 border border-border-custom">
                        {comment.author.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs text-slate-850 dark:text-slate-200">{comment.author}</span>
                        <span className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                          {comment.role}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-auto">{comment.date}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-350 text-xs leading-relaxed whitespace-pre-line">{comment.comment}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Form */}
            {user ? (
              <form onSubmit={handleAddComment} className="bg-card-bg border border-border-custom rounded-2xl p-4.5 space-y-3 shadow-xs">
                <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">Leave a Comment</h4>
                <textarea
                  rows={3}
                  required
                  placeholder="Write a supportive comment, ask a question, or share your tips..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden resize-none"
                />
                <button
                  type="submit"
                  disabled={commentSubmitting}
                  className="bg-primary hover:bg-primary-hover text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {commentSubmitting && (
                    <div className="w-3.5 h-3.5 border border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  <span>Submit Comment</span>
                </button>
              </form>
            ) : (
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4.5 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
                <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span><strong>Join the Conversation:</strong> Please log in or register using the top-right menu to write comments under this post.</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Blog Feed and List */
        <>
          {/* Blog header actions */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-primary">{t.blog}</h2>
              <p className="text-slate-500 text-xs mt-1">
                Read tips from local guides or share your own Sri Lankan journey with the world.
              </p>
            </div>

            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                if (user) {
                  setFormAuthor(user.name);
                }
              }}
              className="bg-primary hover:bg-primary-hover text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              {showAddForm ? "View Feed" : t.writeBlogPost}
            </button>
          </div>

          {showAddForm ? (
            /* Blog Publish Form */
            <form
              onSubmit={handlePublishPost}
              className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs max-w-xl mx-auto space-y-4"
            >
              <h3 className="font-bold text-lg text-primary border-b border-border-custom pb-2">
                Publish Your Story
              </h3>

              {!user && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Your Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Amelia West"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Post Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Climbing Adam's Peak at Midnight"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  >
                    <option value="General">General Tips</option>
                    <option value="Food">Local Cuisine</option>
                    <option value="Adventure">Adventure & Hiking</option>
                    <option value="Transport">Trains & Transit</option>
                    <option value="Culture">Heritage & Culture</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Brief Snippet</label>
                <input
                  type="text"
                  placeholder="e.g. A quick guide on how to prepare for the 5,000 steps climb up Sri Pada."
                  value={formSnippet}
                  onChange={(e) => setFormSnippet(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Article Body</label>
                <textarea
                  rows={6}
                  placeholder="Describe your journey, tips on local guide rates, equipment to pack, or places to eat..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Publish Article
              </button>
            </form>
          ) : (
            /* Blog Feed and Filtering */
            <div className="space-y-6">
              {/* Filters */}
              <div className="bg-card-bg border border-border-custom rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center shadow-xs">
                <div className="relative flex-1 w-full">
                  <input
                    type="text"
                    placeholder="Search blog posts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                  <svg className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-primary text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {cat === "all" ? t.all : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Posts Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4 hover:border-primary/40 transition-colors cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span className="bg-primary/10 text-primary dark:text-emerald-400 font-bold px-2 py-0.5 rounded">
                          {post.category}
                        </span>
                        <span>{post.date}</span>
                      </div>

                      <h3 className="font-bold text-base leading-snug text-slate-850 dark:text-slate-100">
                        {post.title}
                      </h3>

                      <p className="text-xs text-slate-500 font-medium italic">
                        By {post.author} ({post.role})
                      </p>

                      <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed line-clamp-4">
                        {post.content}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleLikePost(post.id); }}
                        className="flex items-center gap-1 text-slate-400 hover:text-red-500 text-xs transition-colors cursor-pointer"
                      >
                        <svg className="w-3 h-3 text-red-500 fill-current" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        <span className="font-bold">{post.likes} likes</span>
                      </button>
                      <span className="text-[10px] text-primary font-bold hover:underline flex items-center gap-0.5">
                        <span>Read details</span>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {filteredPosts.length === 0 && (
                <div className="text-center py-12 bg-card-bg border border-border-custom rounded-2xl">
                  <p className="text-slate-500 text-xs">No travel articles found. Write one yourself!</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* AI Takeaways Receipt Modal */}
      {showReceiptModal && selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-800 border border-slate-300 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-6">
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Receipt Header */}
            <div className="border-b-2 border-dashed border-slate-200 pb-4 text-center space-y-1">
              <span className="bg-primary/10 text-primary text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                Traveler AI Article Digest
              </span>
              <h3 className="text-base font-black tracking-wide uppercase text-slate-800 pt-1">
                TipGo Sri Lanka Blog Insights
              </h3>
              <p className="text-[10px] text-slate-400">Gemini Powered High-Impact Key Takeaways</p>
            </div>

            {/* Details Table */}
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Article Title:</span>
                <span className="font-bold text-right text-slate-700 max-w-[240px] truncate">{selectedPost.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Author:</span>
                <span className="font-bold text-slate-700">{selectedPost.author}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Category:</span>
                <span className="font-bold text-slate-700">{selectedPost.category || "Sri Lanka Travel"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Digest Date:</span>
                <span className="font-bold text-slate-700">{new Date().toLocaleDateString()}</span>
              </div>
            </div>

            {/* Takeaways List styled like details box */}
            <div className="border-t border-slate-100 pt-4 space-y-3 bg-slate-50 p-4 rounded-xl border border-dashed text-xs">
              <div className="font-black text-slate-800 text-[10px] uppercase tracking-wider pb-1 border-b border-slate-200">
                Key Bullet Points
              </div>
              {takeaways
                .split("\n")
                .map(line => line.replace(/^[\s*\-•\d.]+\s*/, "").trim())
                .filter(line => line.length > 0)
                .slice(0, 3)
                .map((point, idx) => (
                  <div key={idx} className="flex gap-2 items-start leading-normal text-slate-700 font-medium">
                    <span className="text-primary font-bold">{idx + 1}.</span>
                    <span>{point}</span>
                  </div>
                ))}
            </div>

            {/* Faux Barcode decoration */}
            <div className="flex flex-col items-center space-y-1">
              <div className="flex gap-0.5 justify-center h-8 w-44">
                {[1, 2, 4, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 1, 2, 3, 1, 1, 2].map((w, idx) => (
                  <div key={idx} className="bg-slate-700 h-full" style={{ width: `${w}px` }} />
                ))}
              </div>
              <span className="font-mono text-[9px] text-slate-400 font-bold">DIGEST-REF-{selectedPost.id || selectedPost._id || "BLOG"}</span>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer text-center"
              >
                Print Digest
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="flex-1 bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer text-center"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
