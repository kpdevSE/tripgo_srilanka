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
  const { user, token, loading, login, register, error, clearError, logout } = useAuth();
  const { showToast } = useNotification();

  // Tab & Language States
  const [activeTab, setActiveTab] = useState<"explore" | "planner" | "booking" | "blog" | "chat" | "profile" | "weather" | "admin">("explore");
  const [language, setLanguage] = useState<Language>("en");
  const t = translations[language];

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

  // Redirect admins to Admin Portal, switch regular users back to explore if on admin tab
  useEffect(() => {
    if (user?.role === "admin") {
      setActiveTab("admin");
    } else if (activeTab === "admin") {
      setActiveTab("explore");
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
          <div className="flex items-center gap-2 font-bold text-lg cursor-pointer shrink-0" onClick={() => setActiveTab("explore")}>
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
              : (["explore", "planner", "booking", "blog", "chat", "profile", "weather"] as const)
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
              />
            )}

            {activeTab === "booking" && (
              <BookingSection
                language={language}
                onBookingSuccess={() => setActiveTab("profile")}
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
              ⚙️ Developer simulation panel (Travel Disruption Alerts)
            </h4>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Use these buttons to inject test travel warnings and observe how alerts populate dynamically in the Guides, Timelines, and Warning Banners.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={() => handleAlertSimulate("weather", "galle", "Flood Warning: Galle Coastal area", "Galle Face Green and Coastal Fort walking path flooded. Expect walking delays.", "danger")}
                className="bg-red-500 hover:bg-red-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors"
              >
                🚨 Inject Galle Coastal Flooding
              </button>
              <button
                onClick={() => handleAlertSimulate("road", "ella", "A5 Highway Landslide blockage", "A5 highway blockages reported near Kithaella junction. Re-route via Hatton.", "warning")}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors"
              >
                ⚠️ Inject Ella Landslide
              </button>
              <button
                onClick={() => handleAlertSimulate("safety", "yala", "Park Closed for Elephant Census", "Yala National Park Block 1 closed temporarily on June 26th for local census.", "info")}
                className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors"
              >
                ℹ️ Inject Yala Temporary Closure
              </button>
              <button
                onClick={handleClearSimAlerts}
                className="bg-slate-200 hover:bg-slate-350 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors"
              >
                🔄 Reset / Clear Sim Alerts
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
                <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-lg text-xs font-semibold">
                  ⚠️ {error}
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

              <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-border-custom text-[10px] text-slate-400 leading-normal">
                🔐 <strong>Secure Auth Note:</strong> Registrations are signed securely via HMAC-SHA256 JWT tokens. The token is kept in local cookies/storage and passed to authenticated endpoint headers.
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
                  : (["explore", "planner", "booking", "blog", "chat", "profile", "weather"] as const)
                ).map((tab) => {
                  const isActive = activeTab === tab;
                  const icons = {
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
