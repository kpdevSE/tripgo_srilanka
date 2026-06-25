"use client";

import React, { useState, useEffect } from "react";
import { ChatMessage, initialChatMessages } from "@/utils/mockData";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { Language, translations } from "@/utils/languages";

interface CommunityChatProps {
  language: Language;
}

export default function CommunityChat({ language }: CommunityChatProps) {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  // Chat states
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeChannel, setActiveChannel] = useState<"general" | "qa">("general");
  const [newMessage, setNewMessage] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  useEffect(() => {
    const fetchChat = async () => {
      try {
        const res = await fetch("/api/chat");
        if (res.ok) {
          const data = await res.json();
          const formatted = data.map((m: any) => ({
            ...m,
            id: m._id || m.id,
            replies: m.replies.map((r: any) => ({
              ...r,
              id: r._id || r.id,
            })),
          }));
          setMessages(formatted);
        } else {
          const stored = localStorage.getItem("tipgo_chat_messages");
          setMessages(stored ? JSON.parse(stored) : initialChatMessages);
        }
      } catch (err) {
        console.error("Error fetching chat:", err);
        const stored = localStorage.getItem("tipgo_chat_messages");
        setMessages(stored ? JSON.parse(stored) : initialChatMessages);
      }
    };
    fetchChat();
  }, []);

  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const authorName = user ? user.name : "Guest Traveler";
    const authorRole = user ? "Traveler" : "Traveler";
    const authorAvatar = user ? "🧗" : "✈️";

    const msgPayload = {
      author: authorName,
      role: authorRole,
      avatar: authorAvatar,
      message: newMessage,
      channel: activeChannel,
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(msgPayload),
      });

      if (res.ok) {
        const savedMsg = await res.json();
        const formattedMsg = {
          ...savedMsg,
          id: savedMsg._id || savedMsg.id,
        };
        setMessages((prev) => [formattedMsg, ...prev]);

        // Query Gemini chatbot backend for automated expert reply
        setTimeout(async () => {
          try {
            const prompt = `You are a Local Guide Expert replying in a community chat to this traveler question/message: "${newMessage}". Keep your reply very concise (under 2 sentences), highly practical, friendly, and localized to Sri Lanka. Format any costs in LKR. Do not use raw single quotes in JSX.`;
            
            console.log("[FRONTEND COMMUNITY CHAT AI EXPERT] Request Prompt:", prompt);

            const aiRes = await fetch("/api/ai/chat", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ message: prompt })
            });

            let aiMessage = "Ayubowan! Let me look into that for you. What else would you like to know about Sri Lanka?";
            if (aiRes.ok) {
              const aiData = await aiRes.json();
              console.log("[FRONTEND COMMUNITY CHAT AI EXPERT] Response Success:", aiData);
              aiMessage = aiData.response;
            } else {
              console.error("[FRONTEND COMMUNITY CHAT AI EXPERT] Server Error Status:", aiRes.status);
            }

            const replyPayload = {
              author: "TipGo Assistant",
              role: "Local Expert",
              avatar: "🤖",
              message: aiMessage,
            };

            const replyRes = await fetch(`/api/chat/${formattedMsg.id}/reply`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(replyPayload),
            });

            if (replyRes.ok) {
              const updatedParentMsg = await replyRes.json();
              const formattedParent = {
                ...updatedParentMsg,
                id: updatedParentMsg._id || updatedParentMsg.id,
              };
              setMessages((prev) =>
                prev.map((m) => (m.id === formattedMsg.id ? formattedParent : m))
              );
            }
          } catch (replyErr) {
            console.error("Error posting automated reply:", replyErr);
          }
        }, 1500);
      }
    } catch (err) {
      console.error("Error posting chat message:", err);
      // Fallback local post
      const msg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        author: authorName,
        role: authorRole as any,
        avatar: authorAvatar,
        message: newMessage,
        timestamp: new Date().toISOString(),
        replies: [],
      };
      setMessages([msg, ...messages]);
    }

    setNewMessage("");
  };

  const handlePostReply = async (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;

    const authorName = user ? user.name : "Guest Traveler";
    const authorRole = user ? "Traveler" : "Traveler";
    const authorAvatar = user ? "🧗" : "✈️";

    const replyPayload = {
      author: authorName,
      role: authorRole,
      avatar: authorAvatar,
      message: replyMessage,
    };

    try {
      const res = await fetch(`/api/chat/${parentId}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(replyPayload),
      });

      if (res.ok) {
        const updatedParentMsg = await res.json();
        const formattedParent = {
          ...updatedParentMsg,
          id: updatedParentMsg._id || updatedParentMsg.id,
        };
        setMessages((prev) =>
          prev.map((m) => (m.id === parentId ? formattedParent : m))
        );
        showToast("Reply posted successfully!", "success");
      } else {
        showToast("Error saving reply to backend.", "error");
      }
    } catch (err) {
      console.error("Error posting reply:", err);
      // Fallback local reply
      const reply = {
        id: Math.random().toString(36).substr(2, 9),
        author: authorName,
        role: authorRole,
        avatar: authorAvatar,
        message: replyMessage,
        timestamp: new Date().toISOString(),
      };
      const updated = messages.map((m) => {
        if (m.id === parentId) {
          return { ...m, replies: [...m.replies, reply] };
        }
        return m;
      });
      setMessages(updated);
    }

    setReplyMessage("");
    setActiveReplyId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Channels Sidebar */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-card-bg border border-border-custom rounded-2xl p-4 shadow-xs">
          <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider mb-3">Advice Boards</h3>

          <div className="space-y-2">
            <button
              onClick={() => setActiveChannel("general")}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeChannel === "general"
                  ? "bg-primary text-white"
                  : "bg-slate-50 dark:bg-slate-900 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>💬</span>
              General Discussion
            </button>

            <button
              onClick={() => setActiveChannel("qa")}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeChannel === "qa"
                  ? "bg-primary text-white"
                  : "bg-slate-50 dark:bg-slate-900 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>❓</span>
              Q&A / Local Advice
            </button>
          </div>
        </div>
      </div>

      {/* Main Discussion Thread */}
      <div className="lg:col-span-3 space-y-6">
        {/* Post Message Input */}
        <form onSubmit={handlePostMessage} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg">
              {user ? "🧗" : "✈️"}
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                {user ? user.name : "Posting as Guest"}
              </h4>
              <p className="text-[10px] text-slate-400">Sri Lanka Travel Board</p>
            </div>
          </div>

          <div className="relative">
            <textarea
              rows={3}
              placeholder={activeChannel === "qa" ? "Ask a specific question (e.g. Can I buy train tickets on the day?)..." : t.chatPrompt}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              required
              className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-3 text-xs md:text-sm focus:ring-2 focus:ring-primary focus:outline-hidden"
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-1 text-[10px] text-slate-400 pointer-events-none select-none">
              <span>Markdown supported</span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-5 py-2 rounded-xl transition-colors"
            >
              Post Message
            </button>
          </div>
        </form>

        {/* Message Feeds */}
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-lg shadow-xs">
                    {msg.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{msg.author}</span>
                      <span className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-[9px] font-semibold px-2 py-0.2 rounded">
                        {msg.role}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(msg.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-slate-700 dark:text-slate-300 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                {msg.message}
              </p>

              {/* Replies */}
              {msg.replies.length > 0 && (
                <div className="border-l-2 border-slate-200 dark:border-slate-800 pl-6 space-y-4 mt-2">
                  {msg.replies.map((reply) => (
                    <div key={reply.id} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px]">{reply.avatar}</span>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{reply.author}</span>
                        <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-[8px] font-bold px-1.5 py-0.2 rounded">
                          {reply.role}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {new Date(reply.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                        {reply.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Form */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                {activeReplyId === msg.id ? (
                  <form onSubmit={(e) => handlePostReply(e, msg.id)} className="w-full flex gap-2">
                    <input
                      type="text"
                      placeholder="Write advice reply..."
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      required
                      className="flex-1 bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="submit"
                      className="bg-primary text-white font-bold text-xs px-3 py-1.5 rounded-lg"
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveReplyId(null)}
                      className="text-slate-400 text-xs px-2"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => {
                      setActiveReplyId(msg.id);
                      setReplyMessage("");
                    }}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <span>💬</span> Reply to post
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
