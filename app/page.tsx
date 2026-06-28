"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { Language, translations } from "@/utils/languages";
import { TravelAlert, initialAlerts } from "@/utils/mockData";
import ExploreSection from "@/components/ExploreSection";
import ItineraryPlanner from "@/components/ItineraryPlanner";
import BookingSection from "@/components/BookingSection";
import BlogSection from "@/components/BlogSection";
import CommunityChat from "@/components/CommunityChat";
import ProfileSection from "@/components/ProfileSection";
import WeatherMapSection from "@/components/WeatherMapSection";
import AdminSection from "@/components/AdminSection";

export default function Home() {
  const { user, token, loading, login, register, error, clearError, logout, updateProfile } = useAuth();
  const { showToast } = useNotification();

  // Tab & Language States
  const [activeTab, setActiveTab] = useState<"home" | "explore" | "planner" | "booking" | "blog" | "chat" | "profile" | "weather" | "admin">("home");
  const [language, setLanguage] = useState<Language>("en");
  const t = translations[language];

  // Deep Link & Search States
  const [selectedTourId, setSelectedTourId] = useState<string | null>(null);
  const [initialPlannerTab, setInitialPlannerTab] = useState<"timeline" | "warnings" | "aigen">("timeline");
  
  // Search Widget states
  const [searchDest, setSearchDest] = useState("sigiriya");
  const [searchStyle, setSearchStyle] = useState("adventure");
  const [searchPace, setSearchPace] = useState("standard");
  const [isSearchingPlan, setIsSearchingPlan] = useState(false);

  const handleSearchPlanAI = async () => {
    setIsSearchingPlan(true);
    try {
      if (user && updateProfile) {
        const currentPrefs = user.preferences || [];
        const cleanedPrefs = currentPrefs.filter(p => !p.startsWith("pace:") && !p.startsWith("diet:"));
        
        if (!cleanedPrefs.includes(searchStyle)) {
          cleanedPrefs.push(searchStyle);
        }
        
        const updatedPrefs = [...cleanedPrefs, `pace:${searchPace}`];
        await updateProfile({ preferences: updatedPrefs });
        showToast("Travel preferences synchronized with your profile!", "success");
      } else {
        showToast("Plan pre-configured. Log in to save to your traveler profile!", "info");
      }
      
      setInitialPlannerTab("aigen");
      setActiveTab("planner");
    } catch (err) {
      console.error("AI pre-plan preference update failed:", err);
      setInitialPlannerTab("aigen");
      setActiveTab("planner");
    } finally {
      setIsSearchingPlan(false);
    }
  };

  // Alerts State (loaded from localStorage to allow admin simulation edits)
  const [alerts, setAlerts] = useState<TravelAlert[]>([]);

  // Itinerary communication triggers
  const [addItemTrigger, setAddItemTrigger] = useState<string | null>(null);

  // Auth Dialog States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setFormName] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);

  // Chatbot states
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "model"; text: string }>>([
    {
      role: "model",
      text: "Ayubowan & Vanakkam! I am your TipGo Sri Lanka AI Travel Assistant. Ask me anything about local destinations, weather, directions, cultural guidelines, or Sinhala/Tamil phrases!"
    }
  ]);
  const [loadingChat, setLoadingChat] = useState<boolean>(false);

  const handleQuickPrompt = (promptText: string) => {
    setChatInput("");
    sendChatMessage(promptText);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput("");
    sendChatMessage(msg);
  };

  const sendChatMessage = async (userMessage: string) => {
    const updatedHistory = [...chatHistory, { role: "user" as const, text: userMessage }];
    setChatHistory(updatedHistory);
    setLoadingChat(true);

    try {
      const cleanedPrefs = user ? (user.preferences || []).filter(p => !p.startsWith("pace:") && !p.startsWith("diet:")) : [];
      const travelPace = user?.preferences?.find(p => p.startsWith("pace:"))?.replace("pace:", "") || "standard";
      const dietaryNeed = user?.preferences?.find(p => p.startsWith("diet:"))?.replace("diet:", "") || "none";

      const requestPayload = {
        message: userMessage,
        history: updatedHistory.slice(0, -1).map(h => ({
          role: h.role,
          parts: [{ text: h.text }]
        })),
        profile: user ? {
          preferences: cleanedPrefs,
          pace: travelPace,
          diet: dietaryNeed
        } : undefined
      };

      console.log("[FRONTEND AI CHAT CHATBOT] Sending request payload:", requestPayload);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(requestPayload)
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND AI CHAT CHATBOT] Received response successfully:", data);
        setChatHistory(prev => [...prev, { role: "model", text: data.response }]);
      } else {
        console.error("[FRONTEND AI CHAT CHATBOT] Server returned an error status:", res.status);
        setChatHistory(prev => [...prev, { role: "model", text: "I apologize, but I failed to fetch a response. Please try sending your message again." }]);
      }
    } catch (err) {
      console.error("[FRONTEND AI CHAT CHATBOT] Network or parsing error occurred:", err);
      setChatHistory(prev => [...prev, { role: "model", text: "Unable to connect to the AI travel assistant. Please check your internet connection." }]);
    } finally {
      setLoadingChat(false);
    }
  };

  // Redirect admins to Admin Portal, switch regular users back to home if on admin tab
  useEffect(() => {
    if (user?.role === "admin") {
      setActiveTab("admin");
    } else if (activeTab === "admin") {
      setActiveTab("home");
    }
  }, [user]);

  // Load alerts from backend
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await fetch("/api/alerts");
        if (res.ok) {
          const data = await res.json();
          const formatted = data.map((a: any) => ({
            ...a,
            id: a._id || a.id
          }));
          setAlerts(formatted);
        } else {
          const storedAlerts = localStorage.getItem("tipgo_alerts");
          setAlerts(storedAlerts ? JSON.parse(storedAlerts) : initialAlerts);
        }
      } catch (err) {
        console.error("Error fetching alerts:", err);
        const storedAlerts = localStorage.getItem("tipgo_alerts");
        setAlerts(storedAlerts ? JSON.parse(storedAlerts) : initialAlerts);
      }
    };
    fetchAlerts();
  }, []);

  const handleAlertSimulate = async (type: "weather" | "road" | "safety", destId: string, title: string, message: string, severity: "warning" | "danger" | "info") => {
    const alertData = {
      destinationId: destId,
      type,
      title,
      message,
      severity,
    };

    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(alertData)
      });

      if (res.ok) {
        const savedAlert = await res.json();
        const formatted = {
          ...savedAlert,
          id: savedAlert._id || savedAlert.id
        };
        setAlerts((prev) => [formatted, ...prev]);
        showToast("Disruption alert simulated successfully!", "success");
      } else {
        showToast("Failed to simulate alert on backend.", "error");
      }
    } catch (err) {
      console.error("Error simulating alert:", err);
      // Fallback local simulation
      const newAlert: TravelAlert = {
        id: `sim-${Date.now()}`,
        destinationId: destId,
        type,
        title,
        message,
        severity,
        date: new Date().toISOString().split("T")[0]
      };
      setAlerts([newAlert, ...alerts]);
    }
  };

  const handleClearSimAlerts = async () => {
    try {
      const res = await fetch("/api/alerts", {
        method: "DELETE"
      });

      if (res.ok) {
        const resetAlerts = await res.json();
        const formatted = resetAlerts.map((a: any) => ({
          ...a,
          id: a._id || a.id
        }));
        setAlerts(formatted);
        showToast("Disruption alerts reset successfully!", "success");
      } else {
        showToast("Failed to reset alerts on backend.", "error");
      }
    } catch (err) {
      console.error("Error clearing alerts:", err);
      setAlerts(initialAlerts);
    }
  };

  const handleAddToItineraryTrigger = (destName: string) => {
    setAddItemTrigger(destName);
    setActiveTab("planner");
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    let success = false;

    if (authMode === "login") {
      success = await login(authEmail, authPassword);
    } else {
      success = await register(authName, authEmail, authPassword);
    }

    setAuthSubmitting(false);
    if (success) {
      setShowAuthModal(false);
      showToast(authMode === "login" ? "Successfully logged in!" : "Account created successfully!", "success");
      // Reset fields
      setAuthEmail("");
      setAuthPassword("");
      setFormName("");
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800 dark:text-slate-200">
      {/* Sticky Premium Header */}
      <header className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-border-custom z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-2 font-bold text-lg cursor-pointer shrink-0" onClick={() => setActiveTab("home")}>
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-xs">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5L12 8z" />
              </svg>
            </div>
            <span className="text-primary font-black uppercase tracking-wider hidden sm:inline">
              TipGo <span className="text-accent">Sri Lanka</span>
            </span>
            <span className="text-primary font-black uppercase tracking-wider sm:hidden">
              TipGo
            </span>
          </div>

          {/* Navigation Tabs (Desktop View) */}
          <nav className="hidden lg:flex gap-1">
            {(user?.role === "admin"
              ? (["admin"] as const)
              : (["home", "explore", "planner", "booking", "blog", "chat", "profile", "weather"] as const)
            ).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === tab
                    ? "bg-primary/10 text-primary dark:text-emerald-400"
                    : "text-slate-655 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-850"
                }`}
              >
                {t[tab]}
              </button>
            ))}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2.5">
            {/* Language Selector (Desktop View) */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="hidden lg:block bg-slate-100 dark:bg-slate-800 border border-border-custom text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-hidden"
            >
              <option value="en">English (EN)</option>
              <option value="si">සිංහල (SI)</option>
              <option value="ta">தமிழ் (TA)</option>
              <option value="fr">Français (FR)</option>
            </select>

            {/* Auth Button */}
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : user ? (
              <button
                onClick={() => setActiveTab(user.role === "admin" ? "admin" : "profile")}
                className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold p-1 pr-3 sm:pr-4 rounded-xl transition-all shadow-xs shrink-0"
              >
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.name}
                    className="w-6 h-6 rounded-lg object-cover border border-white/20 shrink-0"
                  />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0 ml-2" />
                )}
                <span className="max-w-[75px] xs:max-w-[100px] sm:max-w-[140px] md:max-w-[180px] lg:max-w-[150px] xl:max-w-[200px] truncate">
                  {user.name}
                </span>
              </button>
            ) : (
              <button
                onClick={() => {
                  clearError();
                  setAuthMode("login");
                  setShowAuthModal(true);
                }}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-4 py-1.5 rounded-xl transition-colors shrink-0"
              >
                {t.login}
              </button>
            )}

            {/* Hamburger Toggle (Mobile/Tablet View) */}
            <button
              onClick={() => setShowDrawer(true)}
              className="lg:hidden p-2 rounded-xl text-slate-655 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open Navigation Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Global Disruption Banner */}
      {alerts.length > 0 && (
        <div className="bg-amber-500/90 dark:bg-amber-600/95 text-slate-900 dark:text-white px-4 py-2 text-center text-xs font-bold shadow-xs relative flex items-center justify-center gap-2 z-30">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>
            {t.activeDisruptions}: {alerts.filter((a) => a.severity === "danger" || a.severity === "warning").length} warnings are active. Check explore pages & itinerary view for details.
          </span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Tagline for Explore Tab */}
        {activeTab === "explore" && (
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 mt-2">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-primary dark:text-slate-100">
              {t.welcome}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
              {t.tagline}
            </p>
          </div>
        )}

        {/* Tab contents */}
        {user?.role === "admin" ? (
          activeTab === "admin" && <AdminSection language={language} />
        ) : (
          <>
            {activeTab === "home" && (
              <div className="space-y-12 animate-fadeIn">
                {/* Hero Banner Section */}
                <div 
                  className="relative rounded-3xl overflow-hidden shadow-2xl bg-cover bg-center min-h-[500px] flex items-center justify-center p-8 sm:p-12 md:p-16"
                  style={{
                    backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.55), rgba(15, 23, 42, 0.85)), url('/mountain.jpg')`
                  }}
                >
                  <div className="max-w-3xl text-center space-y-6 z-10">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full backdrop-blur-md">
                      <svg className="w-3.5 h-3.5 text-emerald-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      <span>Official Sri Lanka Tourism Companion</span>
                    </span>
                    
                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white leading-tight tracking-tight">
                      Explore Sri Lanka, <br className="hidden sm:inline" />
                      <span className="text-primary dark:text-emerald-400 bg-linear-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">Intelligently Assisted.</span>
                    </h1>
                    
                    <p className="text-slate-200 sm:text-lg max-w-xl mx-auto font-medium leading-relaxed">
                      Plan custom itineraries using Gemini AI, track global weather in real-time, get safety alerts, and explore local cuisine in LKR.
                    </p>
                    
                    <div className="flex flex-wrap items-center justify-center gap-3.5 pt-4">
                      <button
                        onClick={() => {
                          setInitialPlannerTab("aigen");
                          setActiveTab("planner");
                        }}
                        className="bg-primary hover:bg-primary-hover text-white font-bold text-xs px-6 py-3 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg flex items-center gap-2 cursor-pointer"
                      >
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        <span>Start AI Planner</span>
                      </button>
                      
                      <button
                        onClick={() => setActiveTab("booking")}
                        className="bg-white/10 hover:bg-white/15 text-white font-bold text-xs px-6 py-3 rounded-2xl transition-all backdrop-blur-md border border-white/15 flex items-center gap-2 cursor-pointer"
                      >
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                        </svg>
                        <span>Book Excursions</span>
                      </button>
                      
                      <button
                        onClick={() => setActiveTab("explore")}
                        className="bg-transparent hover:bg-white/5 text-slate-350 font-bold text-xs px-5 py-3 rounded-2xl transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Explore Guides</span>
                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  {/* Floating Glass Tag */}
                  <div className="absolute bottom-6 right-6 hidden md:block bg-white/5 dark:bg-slate-900/40 border border-white/10 p-3.5 rounded-2xl backdrop-blur-md shadow-lg max-w-xs text-left">
                    <p className="text-[9px] font-black uppercase text-primary tracking-widest">Trending Destination</p>
                    <h5 className="font-extrabold text-white text-xs mt-0.5">Ella Gap &amp; Rock</h5>
                    <p className="text-[10px] text-slate-300 leading-normal mt-1">Monsoon conditions clear. Peak hiking season has officially commenced.</p>
                  </div>
                </div>

                {/* Real-World Travel Search & Planning Widget */}
                <div className="relative z-20 -mt-8 max-w-5xl mx-auto px-4 sm:px-6">
                  <div className="bg-white dark:bg-slate-900 border border-border-custom rounded-3xl p-6 shadow-xl backdrop-blur-md">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      
                      {/* Destination field */}
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-455 uppercase tracking-wider">Where to go?</label>
                        <div className="relative">
                          <select
                            value={searchDest}
                            onChange={(e) => setSearchDest(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-850 border border-border-custom text-xs font-bold rounded-2xl py-3 px-4 focus:ring-2 focus:ring-primary focus:outline-hidden appearance-none"
                          >
                            <option value="sigiriya">Sigiriya Fortress</option>
                            <option value="galle">Galle Dutch Fort</option>
                            <option value="ella">Ella Mountain Village</option>
                            <option value="kandy">Kandy Sacred City</option>
                            <option value="colombo">Colombo Metropolis</option>
                            <option value="yala">Yala National Park</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                          </div>
                        </div>
                      </div>

                      {/* Travel Style field */}
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-455 uppercase tracking-wider">Travel Style</label>
                        <div className="relative">
                          <select
                            value={searchStyle}
                            onChange={(e) => setSearchStyle(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-850 border border-border-custom text-xs font-bold rounded-2xl py-3 px-4 focus:ring-2 focus:ring-primary focus:outline-hidden appearance-none"
                          >
                            <option value="adventure">Adventure &amp; Hiking</option>
                            <option value="historical">Historical &amp; Culture</option>
                            <option value="nature">Nature &amp; Wildlife</option>
                            <option value="beach">Beaches &amp; Coastal</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                          </div>
                        </div>
                      </div>

                      {/* Pace field */}
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-455 uppercase tracking-wider">Travel Pace</label>
                        <div className="relative">
                          <select
                            value={searchPace}
                            onChange={(e) => setSearchPace(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-850 border border-border-custom text-xs font-bold rounded-2xl py-3 px-4 focus:ring-2 focus:ring-primary focus:outline-hidden appearance-none"
                          >
                            <option value="relaxed">Relaxed / Slow</option>
                            <option value="standard">Standard / Normal</option>
                            <option value="fast">Fast-paced / Active</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                          </div>
                        </div>
                      </div>

                      {/* Search Plan button */}
                      <button
                        onClick={handleSearchPlanAI}
                        disabled={isSearchingPlan}
                        className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold text-xs py-3 px-6 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer h-[46px] w-full"
                      >
                        {isSearchingPlan ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                        )}
                        <span>Create Itinerary with AI</span>
                      </button>
                      
                    </div>
                  </div>
                </div>

                {/* Dynamic Stats Metrics Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl text-center space-y-1 shadow-xs">
                    <span className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">10+ Places</span>
                    <span className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block">Curated Local Guides</span>
                  </div>
                  <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl text-center space-y-1 shadow-xs">
                    <span className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">100% Real</span>
                    <span className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block">Climate Readings</span>
                  </div>
                  <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl text-center space-y-1 shadow-xs">
                    <span className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">LKR Only</span>
                    <span className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block">No Currency Conversion</span>
                  </div>
                  <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl text-center space-y-1 shadow-xs">
                    <span className="text-xl sm:text-2xl font-black text-primary">Gemini 2.5</span>
                    <span className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block">AI travel co-pilot</span>
                  </div>
                </div>

                {/* "How it Works" Steps */}
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Your Journey in 3 Easy Steps</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">Seamless planning, instant execution, and intelligent safety warnings.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-card-bg border border-border-custom p-6 rounded-2xl space-y-3 relative shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black text-sm">1</div>
                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Personalize Your Preferences</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">Set your diet, travel pace, and favorite styles in your Traveler Profile. Gemini customizes every experience around your style.</p>
                    </div>
                    
                    <div className="bg-card-bg border border-border-custom/80 p-6 rounded-2xl space-y-3 relative shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black text-sm">2</div>
                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Auto-Generate Itineraries</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">Let the AI compile a structured 3-day travel plan. Review destinations, transits, and hotels in a single unified dashboard.</p>
                    </div>
                    
                    <div className="bg-card-bg border border-border-custom p-6 rounded-2xl space-y-3 relative shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black text-sm">3</div>
                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Track Live Alerts &amp; Book</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">Receive instant warnings for floods, weather disruptions, or road blockages, and book verified local excursions securely.</p>
                    </div>
                  </div>
                </div>

                {/* Real-World Featured Excursions Showcase */}
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Featured Guided Excursions</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">Book certified guides, local transits, and safaris directly in LKR. Fully integrated with AI travel advising.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      {
                        id: "t1",
                        title: "Sigiriya Guided Climbing Tour",
                        image: "https://images.unsplash.com/photo-1588598124084-2454fb07637a?w=600&auto=format&fit=crop&q=60",
                        duration: "4 Hours",
                        price: 4500,
                        rating: 4.8,
                        reviews: 124,
                        destination: "Sigiriya"
                      },
                      {
                        id: "t2",
                        title: "Ella Tea Plantation Trek",
                        image: "https://images.unsplash.com/photo-1542856391-010fb87dcfed?w=600&auto=format&fit=crop&q=60",
                        duration: "6 Hours",
                        price: 2500,
                        rating: 4.9,
                        reviews: 89,
                        destination: "Ella"
                      },
                      {
                        id: "t3",
                        title: "Mirissa Whale Watching Tour",
                        image: "https://images.unsplash.com/photo-1546708973-b339540b5162?w=600&auto=format&fit=crop&q=60",
                        duration: "5 Hours",
                        price: 8500,
                        rating: 4.7,
                        reviews: 202,
                        destination: "Galle"
                      },
                      {
                        id: "t4",
                        title: "Yala Afternoon Safari Drive",
                        image: "https://images.unsplash.com/photo-1581888227599-779811939961?w=600&auto=format&fit=crop&q=60",
                        duration: "5 Hours",
                        price: 15000,
                        rating: 4.6,
                        reviews: 167,
                        destination: "Yala"
                      }
                    ].map((tour) => (
                      <div key={tour.id} className="group bg-card-bg border border-border-custom rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                        <div>
                          <div className="h-44 relative overflow-hidden">
                            <img src={tour.image} alt={tour.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <span className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 border border-border-custom text-slate-800 dark:text-slate-200 text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs">
                              {tour.destination}
                            </span>
                          </div>
                          
                          <div className="p-4.5 space-y-2">
                            <div className="flex items-center gap-2.5 text-[10px] text-slate-400 font-semibold">
                              <span className="flex items-center gap-1">
                                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>{tour.duration}</span>
                              </span>
                              <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                                <svg className="w-3.5 h-3.5 fill-amber-400 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                <span>{tour.rating}</span>
                              </span>
                              <span>({tour.reviews})</span>
                            </div>
                            
                            <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-205 leading-snug group-hover:text-primary transition-colors">
                              {tour.title}
                            </h4>
                          </div>
                        </div>
                        
                        <div className="p-4.5 pt-0 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between gap-2 mt-2">
                          <div>
                            <span className="text-[8px] text-slate-400 uppercase font-black block">Per Person</span>
                            <span className="text-primary font-bold text-xs">LKR {tour.price.toLocaleString()}</span>
                          </div>
                          
                          <button
                            onClick={() => {
                              setSelectedTourId(tour.id);
                              setActiveTab("booking");
                            }}
                            className="bg-primary hover:bg-primary-hover text-white text-[10px] font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                          >
                            Book Tour
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Features Showcase */}
                <div className="bg-linear-to-br from-slate-50 to-white dark:from-slate-900/20 dark:to-slate-955 border border-border-custom rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
                  <div className="text-center space-y-2">
                    <h3 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Advanced Platform Features</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">Equipped with premium tools designed to make your exploration of Sri Lanka safe and unforgettable.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-2 text-left">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Safety Heatmap</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Explore pins colored by active alerts: red for danger, amber for warnings, and green for safe zones.</p>
                    </div>

                    <div className="space-y-2 text-left">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Phonetic Language Guide</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Translate useful traveler phrases to Sinhala and Tamil, featuring phonetic voice guide playback.</p>
                    </div>

                    <div className="space-y-2 text-left">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5" />
                        </svg>
                      </div>
                      <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Tipping &amp; Expense Guide</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Input budget limits to convert and get customized cash-carrying tips and LKR tipping guides.</p>
                    </div>

                    <div className="space-y-2 text-left">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Sentiment Analyzer</h5>
                      <p className="text-[11px] text-slate-500 leading-relaxed">Get automatic pros &amp; cons summaries and sentiment gauges of reviews for attractions.</p>
                    </div>
                  </div>
                </div>

                {/* Real-World Verified Traveler Testimonials */}
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Verified Traveler Stories</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">See how travelers are using our real-time radar and AI integrations to design the perfect holiday.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      {
                        name: "Elena Perera",
                        country: "Spain",
                        initials: "EP",
                        bgColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                        quote: "TipGo's AI itinerary planner helped us optimize our Kandy-to-Ella trip perfectly. The weather warnings saved us from a huge downpour in Galle!"
                      },
                      {
                        name: "Marcus Vance",
                        country: "United Kingdom",
                        initials: "MV",
                        bgColor: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
                        quote: "Outstanding platform. Real-time alerts kept us safe during a landslide road closure, and the tipping guide was extremely useful."
                      },
                      {
                        name: "Sarah Jenkins",
                        country: "Australia",
                        initials: "SJ",
                        bgColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
                        quote: "We booked the Yala safari and Ella tea estate tour directly through TipGo. Smooth transactions in LKR and fantastic guides."
                      }
                    ].map((testimonial, idx) => (
                      <div key={idx} className="bg-card-bg border border-border-custom p-6 rounded-2xl space-y-4 shadow-xs relative">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl ${testimonial.bgColor} flex items-center justify-center font-black text-xs`}>
                            {testimonial.initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200">{testimonial.name}</h5>
                              <svg className="w-3.5 h-3.5 text-sky-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6.267 3.455a.75.75 0 00-.708-.522 6.002 6.002 0 00-5.18 7.51 6.002 6.002 0 007.485 4.592.75.75 0 00.343-1.29l-1.943-1.942a3.5 3.5 0 01-1.3-2.6v-.004a3.5 3.5 0 011.077-2.475l.22-.222zm7.478 0a.75.75 0 00-.707-.522 6.002 6.002 0 00-5.18 7.51 6.002 6.002 0 007.485 4.592.75.75 0 00.343-1.29l-1.943-1.942a3.5 3.5 0 01-1.3-2.6v-.004a3.5 3.5 0 011.077-2.475l.22-.222z" />
                                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4.13-5.69a.06.06 0 00-.03-.09z" />
                              </svg>
                            </div>
                            <p className="text-[10px] text-slate-400 font-semibold">{testimonial.country} &bull; Verified Guest</p>
                          </div>
                        </div>
                        
                        <div className="flex gap-0.5 text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <svg key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        
                        <p className="text-xs text-slate-600 dark:text-slate-355 leading-relaxed italic">
                          &ldquo;{testimonial.quote}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Real-World Travel FAQ Accordion */}
                <div className="space-y-6 max-w-3xl mx-auto">
                  <div className="text-center space-y-2">
                    <h3 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Frequently Asked Questions</h3>
                    <p className="text-xs text-slate-500">Essential travel answers covering Visa guidelines, monsoons, LKR payments, and AI planning.</p>
                  </div>
                  
                  <div className="space-y-3.5">
                    {[
                      {
                        q: "What visa is required for visiting Sri Lanka?",
                        a: "Most international travelers must apply for an Electronic Travel Authorization (ETA) or eVisa online before arriving. It permits a standard 30-day stay and is usually processed within 24-48 hours. Ensure your passport has at least 6 months validity."
                      },
                      {
                        q: "When is the best time of year to visit Sri Lanka?",
                        a: "Sri Lanka has two distinct monsoons. The southwest monsoon brings rainfall to the west and south coasts (including Galle, Colombo) from May to September. The northeast monsoon affects the east and north coasts from October to January. The central hill country (Kandy, Ella) is mild year-round but can be misty. Plan your areas based on the month!"
                      },
                      {
                        q: "Why are all tour prices shown in Sri Lankan Rupees (LKR)?",
                        a: "Local regulations mandate that all commercial services within Sri Lanka be quoted and settled in Sri Lankan Rupees (LKR). By checking prices and booking directly in LKR, you avoid high dynamic currency conversion markups at local desks."
                      },
                      {
                        q: "Is it safe to travel to Sri Lanka right now?",
                        a: "Yes, Sri Lanka is a safe, friendly, and welcoming country for global travelers. TipGo monitors live monsoon weather feeds and global GDACS disaster trackers to send you instant disruption warning banners so you can adjust your itinerary safely."
                      },
                      {
                        q: "How does the AI itinerary planner work?",
                        a: "When you select your preferences on the Search Widget or in your traveler profile (such as travel pace and favorite styles), our Gemini AI integration auto-calculates travel times, suggests optimal routes, and drafts a 3-day itinerary calendar in seconds."
                      }
                    ].map((faq, idx) => (
                      <details key={idx} className="group border border-border-custom rounded-2xl bg-card-bg p-4 [&_summary::-webkit-details-marker]:hidden">
                        <summary className="flex items-center justify-between cursor-pointer focus:outline-hidden">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-200">{faq.q}</span>
                          <span className="text-slate-400 group-open:rotate-180 transition-transform duration-200">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                            </svg>
                          </span>
                        </summary>
                        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-3 border-t border-border-custom/50 pt-3">
                          {faq.a}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {activeTab === "explore" && (
              <ExploreSection
                language={language}
                alerts={alerts}
                onAddToItinerary={handleAddToItineraryTrigger}
              />
            )}

            {activeTab === "planner" && (
              <ItineraryPlanner
                language={language}
                alerts={alerts}
                initialAddItemTrigger={addItemTrigger}
                onClearTrigger={() => setAddItemTrigger(null)}
                initialPlannerTab={initialPlannerTab}
              />
            )}

            {activeTab === "booking" && (
              <BookingSection
                language={language}
                onBookingSuccess={() => setActiveTab("profile")}
                initialTourId={selectedTourId}
                onClearInitialTourId={() => setSelectedTourId(null)}
              />
            )}

            {activeTab === "blog" && <BlogSection language={language} />}

            {activeTab === "chat" && <CommunityChat language={language} />}

            {activeTab === "profile" && <ProfileSection language={language} />}

            {activeTab === "weather" && <WeatherMapSection language={language} />}
          </>
        )}
      </main>

      {/* Simulator Admin Panel in Footer */}
      <footer className="bg-slate-100 dark:bg-slate-900 border-t border-border-custom py-10 mt-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Admin Simulators */}
          <div className="bg-white dark:bg-slate-950 border border-border-custom p-4.5 rounded-2xl max-w-3xl mx-auto space-y-3">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Developer simulation panel (Travel Disruption Alerts)</span>
            </h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Use these buttons to inject test travel warnings and observe how alerts populate dynamically in the Guides, Timelines, and Warning Banners.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => handleAlertSimulate("weather", "galle", "Flood Warning: Galle Coastal area", "Galle Face Green and Coastal Fort walking path flooded. Expect walking delays.", "danger")}
                className="bg-red-500 hover:bg-red-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span>Inject Galle Coastal Flooding</span>
              </button>
              <button
                onClick={() => handleAlertSimulate("road", "ella", "A5 Highway Landslide blockage", "A5 highway blockages reported near Kithaella junction. Re-route via Hatton.", "warning")}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Inject Ella Landslide</span>
              </button>
              <button
                onClick={() => handleAlertSimulate("safety", "yala", "Park Closed for Elephant Census", "Yala National Park Block 1 closed temporarily on June 26th for local census.", "info")}
                className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Inject Yala Temporary Closure</span>
              </button>
              <button
                onClick={handleClearSimAlerts}
                className="bg-slate-200 hover:bg-slate-350 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
                </svg>
                <span>Reset / Clear Sim Alerts</span>
              </button>
            </div>
          </div>

          <div className="text-center space-y-1">
            <p className="font-semibold text-slate-600 dark:text-slate-400">
              TipGo Sri Lanka Travel Planner & Alerts System.
            </p>
            <p className="text-[10px]">
              Built with Next.js App Router, Tailwind CSS 4, and native cryptographically simulated JWT token endpoints.
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Dialog Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card-bg border border-border-custom rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex border-b border-border-custom mb-5 text-sm font-bold text-center">
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setAuthMode("login");
                }}
                className={`flex-1 pb-2 border-b-2 transition-colors ${
                  authMode === "login" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                {t.login}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setAuthMode("register");
                }}
                className={`flex-1 pb-2 border-b-2 transition-colors ${
                  authMode === "register" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                {t.register}
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Elena Perera"
                    value={authName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-border-custom text-[10px] text-slate-400 leading-normal flex items-start gap-1.5">
                <svg className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span><strong>Secure Auth Note:</strong> Registrations are signed securely via HMAC-SHA256 JWT tokens. The token is kept in local cookies/storage and passed to authenticated endpoint headers.</span>
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                {authSubmitting && (
                  <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                )}
                {authMode === "login" ? "Confirm Log In" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Mobile Slide-Out Drawer Overlay (Relocated to root layout level for correct z-index rendering) */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop with transition fade */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setShowDrawer(false)}
          />
          
          {/* Drawer Content */}
          <div className="fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-white dark:bg-slate-900 border-l border-border-custom shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ease-out transform translate-x-0 z-50">
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border-custom">
                <div className="flex items-center gap-2 font-bold text-base">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-xs">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5L12 8z" />
                    </svg>
                  </div>
                  <span className="text-primary font-black uppercase tracking-wider">
                    TipGo <span className="text-accent">Lanka</span>
                  </span>
                </div>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Close menu"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Vertical Navigation Tabs */}
              <nav className="flex flex-col gap-1.5">
                {(user?.role === "admin"
                  ? (["admin"] as const)
                  : (["home", "explore", "planner", "booking", "blog", "chat", "profile", "weather"] as const)
                ).map((tab) => {
                  const isActive = activeTab === tab;
                  const icons = {
                    home: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                    ),
                    explore: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    ),
                    planner: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    ),
                    booking: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                    ),
                    admin: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    ),
                    blog: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                      </svg>
                    ),
                    chat: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    ),
                    profile: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    ),
                    weather: (
                      <svg className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? "text-primary dark:text-emerald-400" : "text-slate-400 dark:text-slate-555"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                      </svg>
                    )
                  };
                  return (
                    <button
                      key={tab}
                      onClick={() => {
                        setActiveTab(tab);
                        setShowDrawer(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary dark:text-emerald-400"
                          : "text-slate-655 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-850"
                      }`}
                    >
                      {icons[tab as keyof typeof icons]}
                      <span>{t[tab]}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="space-y-4 pt-4 border-t border-border-custom">
              {/* Language Selector */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider mb-2">
                  Select Language / භාෂාව / மொழி
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full bg-slate-100 dark:bg-slate-800 border border-border-custom text-xs font-semibold rounded-lg px-3 py-2 focus:outline-hidden"
                >
                  <option value="en">English (EN)</option>
                  <option value="si">සිංහල (SI)</option>
                  <option value="ta">தமிழ் (TA)</option>
                  <option value="fr">Français (FR)</option>
                </select>
              </div>

              {/* User Info & Quick Log Out in Drawer */}
              {user ? (
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-border-custom space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user.name}
                        className="w-7 h-7 rounded-full object-cover border border-border-custom shrink-0"
                      />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" />
                    )}
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Logged in
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate pr-1">
                    {user.name}
                  </p>
                  <button
                    onClick={() => {
                      logout();
                      setShowDrawer(false);
                    }}
                    className="w-full bg-red-500/10 hover:bg-red-500/15 dark:bg-red-500/5 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold py-2 rounded-lg transition-colors border border-red-500/20"
                  >
                    {t.logout}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowDrawer(false);
                    clearError();
                    setAuthMode("login");
                    setShowAuthModal(true);
                  }}
                  className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2.5 rounded-lg transition-colors text-center block"
                >
                  {t.login}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Chatbot Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen ? (
          <button
            onClick={() => setIsChatOpen(true)}
            className="bg-primary hover:bg-primary-hover text-white p-3.5 rounded-full shadow-2xl transition-transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
            aria-label="Open AI Assistant"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </button>
        ) : (
          <div className="bg-card-bg border border-border-custom rounded-2xl shadow-2xl w-80 sm:w-96 h-[480px] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            {/* Header */}
            <div className="bg-primary text-white p-3.5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <div>
                  <h4 className="font-extrabold text-xs">TipGo AI Travel Assistant</h4>
                  <span className="text-[9px] text-white/80 block">Online &bull; Local Guide</span>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-white hover:text-white/80 p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50 dark:bg-slate-900/40">
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-white rounded-br-none"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-border-custom rounded-bl-none shadow-xs"
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>
                  </div>
                </div>
              ))}
              {loadingChat && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 border border-border-custom rounded-2xl rounded-bl-none p-2.5 shadow-xs max-w-[85%]">
                    <div className="flex gap-1 items-center h-4">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Suggested Quick Prompts */}
            {chatHistory.length <= 1 && (
              <div className="p-2 border-t border-border-custom bg-slate-50 dark:bg-slate-900/20 flex flex-wrap gap-1">
                <button
                  onClick={() => handleQuickPrompt("Translate 'Thank you' & 'How much is this?' to Sinhala and Tamil")}
                  className="text-[9px] bg-white dark:bg-slate-800 border border-border-custom hover:border-primary text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg transition-colors text-left"
                >
                  Translate Sinhala/Tamil
                </button>
                <button
                  onClick={() => handleQuickPrompt("What are the essential cultural etiquette rules for visiting Buddhist temples in Sri Lanka?")}
                  className="text-[9px] bg-white dark:bg-slate-800 border border-border-custom hover:border-primary text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg transition-colors text-left"
                >
                  Temple Etiquette
                </button>
                <button
                  onClick={() => handleQuickPrompt("Recommend key safety tips and directions for traveling around Ella and Kandy")}
                  className="text-[9px] bg-white dark:bg-slate-800 border border-border-custom hover:border-primary text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg transition-colors text-left"
                >
                  Safety &amp; Directions
                </button>
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-2.5 bg-white dark:bg-slate-950 border-t border-border-custom flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask weather, phrases, directions..."
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-1.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                disabled={loadingChat}
              />
              <button
                type="submit"
                disabled={loadingChat || !chatInput.trim()}
                className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white p-1.5 rounded-xl transition-colors flex items-center justify-center cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
