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
    console.log("[CommunityChat] Current user from AuthContext:", user);
  }, [user]);

  // AI Translation & Digest states
  const [translatedMessages, setTranslatedMessages] = useState<Record<string, string>>({});
  const [translatingMessageId, setTranslatingMessageId] = useState<string | null>(null);
  const [boardDigest, setBoardDigest] = useState<string | null>(null);
  const [loadingDigest, setLoadingDigest] = useState(false);
  const [showDigestPanel, setShowDigestPanel] = useState(false);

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
    const authorAvatar = user && user.profilePicture ? user.profilePicture : (user ? "🧗" : "✈️");

    const msgPayload = {
      author: authorName,
      role: authorRole,
      avatar: authorAvatar,
      message: newMessage,
      channel: activeChannel,
      userId: user ? user.id : undefined,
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
        user: user ? { _id: user.id, name: user.name, profilePicture: user.profilePicture } : undefined,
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
    const authorAvatar = user && user.profilePicture ? user.profilePicture : (user ? "🧗" : "✈️");

    const replyPayload = {
      author: authorName,
      role: authorRole,
      avatar: authorAvatar,
      message: replyMessage,
      userId: user ? user.id : undefined,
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
        user: user ? { _id: user.id, name: user.name, profilePicture: user.profilePicture } : undefined,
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

  const handleTranslateMessage = async (msgId: string, text: string) => {
    if (translatedMessages[msgId]) {
      setTranslatedMessages((prev) => {
        const copy = { ...prev };
        delete copy[msgId];
        return copy;
      });
      return;
    }

    setTranslatingMessageId(msgId);
    try {
      const langNames: Record<string, string> = { en: "English", si: "Sinhalese", ta: "Tamil", fr: "French" };
      const targetLang = langNames[language] || "English";
      
      const prompt = `Translate the following travel message into ${targetLang}:\n"${text}"\nReturn only the translated text, do not write any greetings or explanations. Do not use raw single quotes.`;
      
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: prompt }),
      });

      if (res.ok) {
        const data = await res.json();
        setTranslatedMessages((prev) => ({ ...prev, [msgId]: data.response }));
      } else {
        showToast("Failed to translate message.", "error");
      }
    } catch (err) {
      console.error("Translation error:", err);
      showToast("Failed to translate message.", "error");
    } finally {
      setTranslatingMessageId(null);
    }
  };

  const handleGenerateDigest = async () => {
    setLoadingDigest(true);
    setBoardDigest(null);
    setShowDigestPanel(true);
    try {
      const activeChannelMsgs = messages.filter((m: any) => m.channel === activeChannel).slice(0, 10);
      const textToAnalyze = activeChannelMsgs.map((m) => `User ${m.author}: "${m.message}"`).join("\n");
      
      const prompt = `Analyze these recent traveler posts on our Sri Lanka board:\n\n${textToAnalyze}\n\nSummarize the top 3 main concerns or travel advice trends in a structured summary. Write 3 short bullet points (1 sentence each). Focus on practical details like monsoons, transit routes, or safety. Keep prices in LKR. Do not use raw single quotes.`;

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: prompt }),
      });

      if (res.ok) {
        const data = await res.json();
        setBoardDigest(data.response);
      } else {
        showToast("Failed to compile board digest.", "error");
        setShowDigestPanel(false);
      }
    } catch (err) {
      console.error("Digest compilation error:", err);
      showToast("Failed to compile board digest.", "error");
      setShowDigestPanel(false);
    } finally {
      setLoadingDigest(false);
    }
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
        {/* AI Board Digest Co-pilot */}
        <div className="bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/20 rounded-3xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <svg className="w-5 h-5 text-primary shrink-0 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span>AI Board Digest Co-pilot</span>
              </h4>
              <p className="text-[11px] text-slate-500 leading-normal">Let Gemini analyze active threads to generate a summary of traveler tips and warnings.</p>
            </div>
            <button
              onClick={handleGenerateDigest}
              disabled={loadingDigest || messages.length === 0}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs shrink-0"
            >
              {loadingDigest ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Compiling...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  <span>Generate AI Digest</span>
                </>
              )}
            </button>
          </div>

          {showDigestPanel && (
            <div className="bg-white dark:bg-slate-900 border border-border-custom p-4 rounded-2xl text-xs space-y-2.5 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-border-custom/50 pb-2">
                <span className="font-extrabold text-[10px] uppercase text-emerald-600 dark:text-emerald-450 tracking-wider">
                  Gemini 2.5 Board Digest ({activeChannel === "general" ? "General" : "Q&A"})
                </span>
                <button 
                  onClick={() => setShowDigestPanel(false)} 
                  className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1 cursor-pointer"
                >
                  &times;
                </button>
              </div>
              {loadingDigest ? (
                <div className="flex items-center gap-2 py-2 text-slate-400">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing conversations...</span>
                </div>
              ) : (
                <div className="text-slate-655 dark:text-slate-350 leading-relaxed whitespace-pre-line pl-1.5 border-l-2 border-primary/40">
                  {boardDigest}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Post Message Input */}
        <form onSubmit={handlePostMessage} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg overflow-hidden shrink-0">
              {user && user.profilePicture ? (
                <img src={user.profilePicture} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user ? "🧗" : "✈️"
              )}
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
          {messages.filter((msg: any) => (msg.channel || "general") === activeChannel).map((msg) => (
            <div key={msg.id} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-lg shadow-xs overflow-hidden shrink-0">
                    {msg.user && msg.user.profilePicture ? (
                      <img src={msg.user.profilePicture} alt={msg.author} className="w-full h-full object-cover" />
                    ) : msg.avatar && (msg.avatar.startsWith("http") || msg.avatar.startsWith("data:")) ? (
                      <img src={msg.avatar} alt={msg.author} className="w-full h-full object-cover" />
                    ) : (
                      msg.avatar || "🧗"
                    )}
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

              <div className="space-y-2">
                <p className="text-slate-700 dark:text-slate-300 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                  {translatedMessages[msg.id] ? translatedMessages[msg.id] : msg.message}
                </p>
                {translatedMessages[msg.id] && (
                  <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 text-[9px] font-bold px-2 py-0.5 rounded-md">
                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 11.37 7.37 16.5 3 16.5" />
                    </svg>
                    <span>AI Translated</span>
                  </span>
                )}
              </div>

              {/* Replies */}
              {msg.replies.length > 0 && (
                <div className="border-l-2 border-slate-200 dark:border-slate-800 pl-6 space-y-4 mt-2">
                  {msg.replies.map((reply) => (
                    <div key={reply.id} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-[10px] overflow-hidden shrink-0">
                          {reply.user && reply.user.profilePicture ? (
                            <img src={reply.user.profilePicture} alt={reply.author} className="w-full h-full object-cover" />
                          ) : reply.avatar && (reply.avatar.startsWith("http") || reply.avatar.startsWith("data:")) ? (
                            <img src={reply.avatar} alt={reply.author} className="w-full h-full object-cover" />
                          ) : (
                            reply.avatar || "🧗"
                          )}
                        </span>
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
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setActiveReplyId(msg.id);
                        setReplyMessage("");
                      }}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>💬</span> Reply to post
                    </button>
                    
                    <button
                      onClick={() => handleTranslateMessage(msg.id, msg.message)}
                      disabled={translatingMessageId === msg.id}
                      className="text-xs text-slate-455 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-300 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {translatingMessageId === msg.id ? (
                        <>
                          <div className="w-3 h-3 border border-slate-400 border-t-transparent rounded-full animate-spin" />
                          <span>Translating...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 11.37 7.37 16.5 3 16.5" />
                          </svg>
                          <span>{translatedMessages[msg.id] ? "Show Original" : "Translate"}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
